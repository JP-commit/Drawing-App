import type {
  DrawnStroke,
  GuideStroke,
  Lesson,
  LessonFeedback,
} from '../types/lesson';

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Pure TypeScript SVG path sampler supporting M, L, H, V, Q, C, A, Z commands.
 * Normalizes paths into densely sampled 2D points so geometry checks work
 * identically in the browser and in Node/Vitest.
 */
export function sampleSvgPath(d: string, samplesPerSegment = 24): Point2D[] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];

  const points: Point2D[] = [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;

  const nextNum = () => parseFloat(tokens[i++]);
  const isCmd = (tok: string) => /^[a-zA-Z]$/.test(tok);

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++];
    }

    switch (cmd) {
      case 'M': {
        cx = nextNum();
        cy = nextNum();
        sx = cx;
        sy = cy;
        points.push({ x: cx, y: cy });
        cmd = 'L';
        break;
      }
      case 'L': {
        const x = nextNum();
        const y = nextNum();
        for (let s = 1; s <= samplesPerSegment; s++) {
          const t = s / samplesPerSegment;
          points.push({ x: cx + (x - cx) * t, y: cy + (y - cy) * t });
        }
        cx = x;
        cy = y;
        break;
      }
      case 'H': {
        const x = nextNum();
        for (let s = 1; s <= samplesPerSegment; s++) {
          const t = s / samplesPerSegment;
          points.push({ x: cx + (x - cx) * t, y: cy });
        }
        cx = x;
        break;
      }
      case 'V': {
        const y = nextNum();
        for (let s = 1; s <= samplesPerSegment; s++) {
          const t = s / samplesPerSegment;
          points.push({ x: cx, y: cy + (y - cy) * t });
        }
        cy = y;
        break;
      }
      case 'Q': {
        const x1 = nextNum();
        const y1 = nextNum();
        const x = nextNum();
        const y = nextNum();
        for (let s = 1; s <= samplesPerSegment; s++) {
          const t = s / samplesPerSegment;
          const mt = 1 - t;
          points.push({
            x: mt * mt * cx + 2 * mt * t * x1 + t * t * x,
            y: mt * mt * cy + 2 * mt * t * y1 + t * t * y,
          });
        }
        cx = x;
        cy = y;
        break;
      }
      case 'C': {
        const x1 = nextNum();
        const y1 = nextNum();
        const x2 = nextNum();
        const y2 = nextNum();
        const x = nextNum();
        const y = nextNum();
        for (let s = 1; s <= samplesPerSegment; s++) {
          const t = s / samplesPerSegment;
          const mt = 1 - t;
          points.push({
            x: mt * mt * mt * cx + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x,
            y: mt * mt * mt * cy + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y,
          });
        }
        cx = x;
        cy = y;
        break;
      }
      case 'A': {
        const rx = Math.abs(nextNum());
        const ry = Math.abs(nextNum());
        const xAxisRotation = (nextNum() * Math.PI) / 180;
        const largeArcFlag = nextNum();
        const sweepFlag = nextNum();
        const x = nextNum();
        const y = nextNum();

        const arcPts = sampleSvgArc(
          cx,
          cy,
          rx,
          ry,
          xAxisRotation,
          largeArcFlag,
          sweepFlag,
          x,
          y,
          samplesPerSegment * 2,
        );
        points.push(...arcPts);
        cx = x;
        cy = y;
        break;
      }
      case 'Z':
      case 'z': {
        for (let s = 1; s <= samplesPerSegment; s++) {
          const t = s / samplesPerSegment;
          points.push({ x: cx + (sx - cx) * t, y: cy + (sy - cy) * t });
        }
        cx = sx;
        cy = sy;
        break;
      }
      default:
        i++;
        break;
    }
  }

  return points;
}

function sampleSvgArc(
  x1: number,
  y1: number,
  rxIn: number,
  ryIn: number,
  phi: number,
  fA: number,
  fS: number,
  x2: number,
  y2: number,
  steps: number,
): Point2D[] {
  if (x1 === x2 && y1 === y2) return [];
  if (rxIn === 0 || ryIn === 0) {
    return [{ x: x2, y: y2 }];
  }

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cosPhi * dx + sinPhi * dy;
  const y1p = -sinPhi * dx + cosPhi * dy;

  let rx = rxIn;
  let ry = ryIn;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const x1p2 = x1p * x1p;
  const y1p2 = y1p * y1p;
  const num = Math.max(0, rx2 * ry2 - rx2 * y1p2 - ry2 * x1p2);
  const den = rx2 * y1p2 + ry2 * x1p2;
  const factor = den === 0 ? 0 : Math.sqrt(num / den) * (fA === fS ? -1 : 1);

  const cxp = factor * ((rx * y1p) / ry);
  const cyp = factor * (-(ry * x1p) / rx);

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  const vecAngle = (ux: number, uy: number, vx: number, vy: number) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ratio = len === 0 ? 1 : Math.min(1, Math.max(-1, dot / len));
    const sign = ux * vy - uy * vx < 0 ? -1 : 1;
    return sign * Math.acos(ratio);
  };

  const theta1 = vecAngle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dTheta = vecAngle(
    (x1p - cxp) / rx,
    (y1p - cyp) / ry,
    (-x1p - cxp) / rx,
    (-y1p - cyp) / ry,
  );

  if (!fS && dTheta > 0) dTheta -= 2 * Math.PI;
  if (fS && dTheta < 0) dTheta += 2 * Math.PI;

  const pts: Point2D[] = [];
  for (let s = 1; s <= steps; s++) {
    const angle = theta1 + (dTheta * s) / steps;
    const ex = rx * Math.cos(angle);
    const ey = ry * Math.sin(angle);
    pts.push({
      x: cosPhi * ex - sinPhi * ey + cx,
      y: sinPhi * ex + cosPhi * ey + cy,
    });
  }
  return pts;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function resampleStroke(points: Point2D[], step = 6): Point2D[] {
  if (points.length < 2) return points;
  const out: Point2D[] = [points[0]];
  let accum = 0;
  let prev = points[0];
  for (let i = 1; i < points.length; i++) {
    const curr = points[i];
    let d = dist(prev, curr);
    while (accum + d >= step) {
      const t = (step - accum) / d;
      const nx = prev.x + (curr.x - prev.x) * t;
      const ny = prev.y + (curr.y - prev.y) * t;
      const pt = { x: nx, y: ny };
      out.push(pt);
      prev = pt;
      d = dist(prev, curr);
      accum = 0;
    }
    accum += d;
    prev = curr;
  }
  return out;
}

function computeWobbleDegrees(strokes: DrawnStroke[]): number {
  const angleDeltas: number[] = [];
  for (const stroke of strokes) {
    if (stroke.tool === 'eraser') continue;
    const pts = resampleStroke(stroke.points, 8);
    if (pts.length < 4) continue;
    for (let i = 1; i < pts.length - 1; i++) {
      const v1x = pts[i].x - pts[i - 1].x;
      const v1y = pts[i].y - pts[i - 1].y;
      const v2x = pts[i + 1].x - pts[i].x;
      const v2y = pts[i + 1].y - pts[i].y;
      const l1 = Math.hypot(v1x, v1y);
      const l2 = Math.hypot(v2x, v2y);
      if (l1 < 1 || l2 < 1) continue;
      const dot = Math.min(1, Math.max(-1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
      const deg = (Math.acos(dot) * 180) / Math.PI;
      // Ignore sharp intentional corners (> 55 deg)
      if (deg < 55) {
        angleDeltas.push(deg);
      }
    }
  }
  if (angleDeltas.length === 0) return 0;
  return angleDeltas.reduce((a, b) => a + b, 0) / angleDeltas.length;
}

function computeStraightnessRatio(strokes: DrawnStroke[]): number {
  const ratios: number[] = [];
  for (const stroke of strokes) {
    if (stroke.tool === 'eraser' || stroke.points.length < 3) continue;
    let pathLen = 0;
    for (let i = 1; i < stroke.points.length; i++) {
      pathLen += dist(stroke.points[i - 1], stroke.points[i]);
    }
    const direct = dist(stroke.points[0], stroke.points[stroke.points.length - 1]);
    if (direct > 15) {
      ratios.push(pathLen / direct);
    }
  }
  if (ratios.length === 0) return 1;
  return ratios.reduce((a, b) => a + b, 0) / ratios.length;
}

export function sampleAllGuides(guides: GuideStroke[]): Point2D[] {
  return guides.flatMap((g) => sampleSvgPath(g.d, 24));
}

export function analyzeDrawing(lesson: Lesson, strokes: DrawnStroke[]): LessonFeedback {
  const inkStrokes = strokes.filter((s) => s.tool !== 'eraser' && s.points.length >= 2);
  const guidePoints = sampleAllGuides(lesson.guideStrokes);
  const drawnPoints = inkStrokes.flatMap((s) => s.points);

  if (drawnPoints.length < 6) {
    return {
      strength: 'You took the first step onto the page.',
      fixes: [lesson.rubric.fixes.incomplete],
      passed: false,
      metrics: {
        meanGuideDistance: 999,
        coverageRatio: 0,
        wobbleDegrees: 0,
        straightnessRatio: 1,
        closureGap: 999,
        pressureSpread: 0,
      },
    };
  }

  // 1. Distance from drawn points to nearest guide point
  let totalDist = 0;
  for (const dp of drawnPoints) {
    let minD = Infinity;
    for (const gp of guidePoints) {
      const d = dist(dp, gp);
      if (d < minD) minD = d;
    }
    totalDist += minD;
  }
  const meanGuideDistance = totalDist / drawnPoints.length;

  // 2. Guide coverage (how much of the guide has a drawn point within 24 units)
  let covered = 0;
  for (const gp of guidePoints) {
    for (const dp of drawnPoints) {
      if (dist(gp, dp) <= 24) {
        covered++;
        break;
      }
    }
  }
  const coverageRatio = guidePoints.length > 0 ? covered / guidePoints.length : 1;

  // 3. Smoothness (average angle jitter)
  const wobbleDegrees = computeWobbleDegrees(inkStrokes);

  // 4. Straightness (path length vs chord length)
  const straightnessRatio = computeStraightnessRatio(inkStrokes);

  // 5. Closure gap (for closed shapes)
  let closureGap = 0;
  if (lesson.rubric.checks.includes('closure') && inkStrokes.length > 0) {
    const gaps = inkStrokes.map((s) =>
      dist(s.points[0], s.points[s.points.length - 1]),
    );
    closureGap = Math.min(...gaps);
  }

  // 6. Pressure spread
  const pressures = drawnPoints.map((p) => p.pressure);
  const pressureSpread =
    pressures.length > 0 ? Math.max(...pressures) - Math.min(...pressures) : 0;

  const { rubric } = lesson;
  const fixes: string[] = [];

  if (coverageRatio < 0.65) {
    fixes.push(rubric.fixes.incomplete);
  }
  if (
    rubric.checks.includes('guide-accuracy') &&
    meanGuideDistance > rubric.maxMeanDistance
  ) {
    fixes.push(rubric.fixes.accuracy);
  }
  if (
    rubric.checks.includes('smoothness') &&
    wobbleDegrees > rubric.maxWobbleDegrees &&
    fixes.length < 2
  ) {
    fixes.push(rubric.fixes.smoothness);
  }
  if (
    rubric.checks.includes('straightness') &&
    straightnessRatio > 1.09 &&
    fixes.length < 2
  ) {
    fixes.push(rubric.fixes.straightness);
  }
  if (
    rubric.checks.includes('closure') &&
    lesson.id === 'l1-07' &&
    closureGap > 28 &&
    fixes.length < 2
  ) {
    fixes.push(rubric.fixes.closure);
  }
  if (
    rubric.checks.includes('pressure-variation') &&
    pressureSpread < 0.12 &&
    fixes.length < 2
  ) {
    fixes.push(rubric.fixes.pressure);
  }

  // Pick 1 best strength
  let strength = rubric.strengths.accuracy;
  if (meanGuideDistance <= rubric.maxMeanDistance * 0.75 && coverageRatio >= 0.75) {
    strength = rubric.strengths.accuracy;
  } else if (wobbleDegrees <= rubric.maxWobbleDegrees * 0.75) {
    strength = rubric.strengths.smoothness;
  } else if (rubric.checks.includes('straightness') && straightnessRatio <= 1.04) {
    strength = rubric.strengths.straightness;
  } else if (rubric.checks.includes('pressure-variation') && pressureSpread >= 0.15) {
    strength = rubric.strengths.pressure;
  } else {
    strength = rubric.strengths.smoothness;
  }

  const passed = fixes.length === 0;

  return {
    strength,
    fixes: fixes.slice(0, 2),
    passed,
    metrics: {
      meanGuideDistance,
      coverageRatio,
      wobbleDegrees,
      straightnessRatio,
      closureGap,
      pressureSpread,
    },
  };
}
