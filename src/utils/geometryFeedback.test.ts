import { describe, expect, it } from 'vitest';
import { LEVEL_1_LESSONS } from '../data/level1Lessons';
import { analyzeDrawing, sampleSvgPath } from './geometryFeedback';
import type { DrawnStroke } from '../types/lesson';

describe('sampleSvgPath', () => {
  it('samples straight line segments accurately', () => {
    const pts = sampleSvgPath('M 0 0 L 100 0', 10);
    expect(pts.length).toBe(11);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts[10]).toEqual({ x: 100, y: 0 });
  });

  it('samples elliptical arcs for circles', () => {
    const pts = sampleSvgPath('M 115 90 A 55 55 0 1 0 115 200 A 55 55 0 1 0 115 90', 12);
    expect(pts.length).toBeGreaterThan(20);
  });
});

describe('analyzeDrawing', () => {
  const lineLesson = LEVEL_1_LESSONS[0];

  it('passes when strokes closely follow all guide lines', () => {
    const strokes: DrawnStroke[] = [75, 150, 225].map((y, idx) => ({
      id: `s-${idx}`,
      tool: 'pen',
      size: 4,
      color: '#181A1F',
      points: Array.from({ length: 20 }, (_, i) => ({
        x: 48 + ((352 - 48) * i) / 19,
        y,
        pressure: 0.5,
        t: i * 10,
      })),
    }));

    const feedback = analyzeDrawing(lineLesson, strokes);
    expect(feedback.passed).toBe(true);
    expect(feedback.fixes).toHaveLength(0);
    expect(feedback.strength).toBeTruthy();
  });

  it('returns at most two fixes when strokes are off-guide and incomplete', () => {
    const strokes: DrawnStroke[] = [
      {
        id: 'off',
        tool: 'pen',
        size: 4,
        color: '#181A1F',
        points: Array.from({ length: 15 }, (_, i) => ({
          x: 50 + i * 20,
          y: 20 + (i % 2 === 0 ? 18 : -18),
          pressure: 0.5,
          t: i * 10,
        })),
      },
    ];

    const feedback = analyzeDrawing(lineLesson, strokes);
    expect(feedback.passed).toBe(false);
    expect(feedback.fixes.length).toBeGreaterThan(0);
    expect(feedback.fixes.length).toBeLessThanOrEqual(2);
  });
});
