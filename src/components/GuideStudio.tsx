import { useCallback, useEffect, useRef, useState } from 'react';
import getStroke from 'perfect-freehand';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Eye,
  PenTool,
  Pencil,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { BrushTool, DrawnStroke, StrokePoint, SubjectGuide } from '../types/lesson';

interface GuideStudioProps {
  guide: SubjectGuide;
  onBack: () => void;
  onSaveToGallery: (guide: SubjectGuide, imageDataUrl: string, strokeCount: number) => void;
}

const LOGICAL_WIDTH = 400;
const LOGICAL_HEIGHT = 300;

function getSvgPathFromStroke(stroke: number[][]): string {
  if (!stroke.length) return '';
  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...stroke[0], 'Q'] as (string | number)[],
  );
  d.push('Z');
  return d.join(' ');
}

export function GuideStudio({ guide, onBack, onSaveToGallery }: GuideStudioProps) {
  const [mode, setMode] = useState<'watch' | 'practise'>('watch');
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);
  const [playKey, setPlayKey] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showReference, setShowReference] = useState(true);
  const [overlayRef, setOverlayRef] = useState(false);

  // Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<DrawnStroke | null>(null);
  const [tool, setTool] = useState<BrushTool>('pen');
  const [brushSize, setBrushSize] = useState<number>(4.5);
  const [guideOpacity, setGuideOpacity] = useState<number>(65);

  const currentPhase = guide.phases[activePhaseIdx] ?? guide.phases[0];

  // Auto-play step-by-step in Watch mode
  useEffect(() => {
    if (mode !== 'watch') return;
    setActivePhaseIdx(0);
    if (guide.phases.length <= 1) return;

    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      if (idx >= guide.phases.length) {
        window.clearInterval(timer);
      } else {
        setActivePhaseIdx(idx);
      }
    }, 1800);

    return () => window.clearInterval(timer);
  }, [mode, guide, playKey]);

  const renderCanvas = useCallback(
    (allStrokes: DrawnStroke[], current: DrawnStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.scale(canvas.width / LOGICAL_WIDTH, canvas.height / LOGICAL_HEIGHT);

      const toDraw = current ? [...allStrokes, current] : allStrokes;
      for (const stroke of toDraw) {
        if (stroke.points.length === 0) continue;
        const inputPoints = stroke.points.map((p) => [p.x, p.y, p.pressure]);
        const outline = getStroke(inputPoints, {
          size: stroke.tool === 'eraser' ? stroke.size * 2.5 : stroke.size,
          thinning: stroke.tool === 'eraser' ? 0 : stroke.tool === 'pencil' ? 0.65 : 0.55,
          smoothing: 0.5,
          streamline: 0.45,
          simulatePressure: stroke.points.every((p) => p.pressure === 0.5),
        });
        const pathStr = getSvgPathFromStroke(outline);
        if (!pathStr) continue;
        ctx.fillStyle = stroke.tool === 'eraser' ? '#FFFFFF' : stroke.color;
        ctx.globalAlpha = stroke.tool === 'pencil' ? 0.78 : 1;
        ctx.fill(new Path2D(pathStr));
      }
      ctx.restore();
    },
    [],
  );

  useEffect(() => {
    if (mode === 'practise') {
      renderCanvas(strokes, activeStroke);
    }
  }, [mode, strokes, activeStroke, renderCanvas]);

  const toLogicalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT)),
      pressure: e.pressure && e.pressure > 0 ? e.pressure : 0.5,
      t: performance.now(),
    };
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSaveToGallery(guide, dataUrl, strokes.filter((s) => s.tool !== 'eraser').length);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Guides</span>
          </button>

          <div className="flex items-center bg-[#F2F3F5] p-1 rounded-xl border border-[#181A1F]/8">
            <button
              type="button"
              onClick={() => setMode('watch')}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                mode === 'watch'
                  ? 'bg-white text-[#181A1F] shadow-2xs'
                  : 'text-[#525866]'
              }`}
            >
              Watch
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('practise');
                setActivePhaseIdx(0);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                mode === 'practise'
                  ? 'bg-white text-[#181A1F] shadow-2xs'
                  : 'text-[#525866]'
              }`}
            >
              Practise
            </button>
          </div>

          {mode === 'practise' ? (
            <button
              type="button"
              onClick={handleSave}
              disabled={strokes.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D5BD6] hover:bg-[#1648B0] disabled:opacity-40 text-white text-xs font-medium cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedNotice ? 'Saved' : 'Save'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('practise');
                setActivePhaseIdx(0);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D5BD6] hover:bg-[#1648B0] text-white text-xs font-medium cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Trace now</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 space-y-4">
        {/* Stepper bar */}
        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1D5BD6] font-mono-num">
              Step {currentPhase.stepNumber} of {guide.phases.length} · {currentPhase.title}
            </div>
            <p className="text-sm text-[#181A1F] mt-0.5">{currentPhase.instruction}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={activePhaseIdx === 0}
              onClick={() => setActivePhaseIdx((i) => Math.max(0, i - 1))}
              className="p-2 rounded-xl border border-[#181A1F]/12 bg-white hover:bg-[#F8F9FA] disabled:opacity-35 cursor-pointer"
              title="Previous step"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={activePhaseIdx >= guide.phases.length - 1}
              onClick={() =>
                setActivePhaseIdx((i) => Math.min(guide.phases.length - 1, i + 1))
              }
              className="p-2 rounded-xl border border-[#181A1F]/12 bg-white hover:bg-[#F8F9FA] disabled:opacity-35 cursor-pointer"
              title="Next step"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {mode === 'watch' && (
              <button
                type="button"
                onClick={() => setPlayKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#181A1F]/12 bg-white hover:bg-[#F8F9FA] text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
            )}
            {guide.referenceImageUrl && (
              <>
                <button
                  type="button"
                  onClick={() => setShowReference((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                    showReference
                      ? 'bg-[#EBF1FC] border-[#1D5BD6]/35 text-[#1D5BD6]'
                      : 'bg-white border-[#181A1F]/12 text-[#525866]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ref</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayRef((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                    overlayRef
                      ? 'bg-[#181A1F] border-[#181A1F] text-white'
                      : 'bg-white border-[#181A1F]/12 text-[#525866]'
                  }`}
                  title="Show faint reference photo under guide strokes"
                >
                  <span>Underlay</span>
                </button>
              </>
            )}
          </div>
        </div>

        {guide.referenceImageUrl && showReference && (
          <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-3 flex items-center gap-4">
            <div className="w-32 sm:w-40 aspect-[4/3] rounded-lg overflow-hidden border border-[#181A1F]/8 bg-[#FAFBFD] shrink-0">
              <img
                src={guide.referenceImageUrl}
                alt={`${guide.title} reference`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#525866]">
                Target illustration · {guide.title}
              </div>
              <p className="text-xs text-[#8A909E] mt-1">
                Use this finished study as your visual target while tracing each construction and detail phase below.
              </p>
            </div>
          </div>
        )}

        {mode === 'watch' ? (
          <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-3 sm:p-5">
            <div className="relative aspect-[4/3] w-full max-w-3xl mx-auto rounded-xl bg-[#FAFBFD] border border-[#181A1F]/8 overflow-hidden">
              {guide.referenceImageUrl && overlayRef && (
                <img
                  src={guide.referenceImageUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
                />
              )}
              <svg key={playKey} viewBox="0 0 400 300" className="relative w-full h-full">
                {guide.phases.map((phase, idx) => {
                  if (idx > activePhaseIdx) return null;
                  const isCurrent = idx === activePhaseIdx;
                  return phase.strokes.map((s) => (
                    <path
                      key={`${phase.stepNumber}-${s.order}`}
                      d={s.d}
                      fill="none"
                      stroke={isCurrent ? '#1D5BD6' : '#181A1F'}
                      strokeOpacity={isCurrent ? 1 : 0.75}
                      strokeWidth={isCurrent ? 2.8 : 2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ));
                })}
              </svg>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-4 items-center md:items-start">
            <aside className="order-2 md:order-1 w-full md:w-48 bg-white border border-[#181A1F]/10 rounded-2xl p-3 flex md:flex-col gap-3 justify-between shrink-0">
              <div className="flex md:grid md:grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'pen', label: 'Pen', icon: PenTool },
                    { id: 'pencil', label: 'Pencil', icon: Pencil },
                    { id: 'eraser', label: 'Eraser', icon: Eraser },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTool(item.id)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[11px] font-medium cursor-pointer ${
                        tool === item.id
                          ? 'bg-[#EBF1FC] text-[#1D5BD6]'
                          : 'bg-[#F8F9FA] text-[#525866]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:flex gap-1.5">
                {[3, 4.5, 8].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setBrushSize(sz)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      brushSize === sz
                        ? 'bg-[#181A1F] text-white'
                        : 'bg-[#F8F9FA] text-[#525866]'
                    }`}
                  >
                    {sz === 3 ? 'S' : sz === 4.5 ? 'M' : 'L'}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-1 min-w-[100px] md:min-w-0">
                <div className="flex items-center justify-between text-[11px] text-[#525866]">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    Guide
                  </span>
                  <span className="font-mono-num">{guideOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={guideOpacity}
                  onChange={(e) => setGuideOpacity(Number(e.target.value))}
                  className="w-full accent-[#1D5BD6]"
                />
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={strokes.length === 0}
                  onClick={() => setStrokes((s) => s.slice(0, -1))}
                  className="flex-1 p-2 rounded-xl bg-[#F8F9FA] disabled:opacity-40 flex justify-center cursor-pointer"
                  title="Undo"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={strokes.length === 0}
                  onClick={() => setStrokes([])}
                  className="flex-1 p-2 rounded-xl bg-[#F8F9FA] disabled:opacity-40 flex justify-center cursor-pointer"
                  title="Clear"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </aside>

            <div className="order-1 md:order-2 flex-1 w-full max-w-3xl bg-white border border-[#181A1F]/12 rounded-2xl p-2 sm:p-3">
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#181A1F]/8 bg-white">
                <canvas
                  ref={canvasRef}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setActiveStroke({
                      id: `${Date.now()}`,
                      points: [toLogicalPoint(e)],
                      tool,
                      size: brushSize,
                      color: tool === 'pencil' ? '#4B5563' : '#181A1F',
                    });
                  }}
                  onPointerMove={(e) => {
                    if (!activeStroke) return;
                    const pt = toLogicalPoint(e);
                    setActiveStroke((prev) =>
                      prev ? { ...prev, points: [...prev.points, pt] } : null,
                    );
                  }}
                  onPointerUp={() => {
                    if (!activeStroke) return;
                    setStrokes((prev) => [...prev, activeStroke]);
                    setActiveStroke(null);
                  }}
                  onPointerCancel={() => setActiveStroke(null)}
                  className="w-full h-full block touch-none cursor-crosshair"
                />

                {guideOpacity > 0 && (
                  <div
                    className="absolute inset-0 w-full h-full pointer-events-none select-none"
                    style={{ opacity: guideOpacity / 100 }}
                  >
                    {guide.referenceImageUrl && overlayRef && (
                      <img
                        src={guide.referenceImageUrl}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover opacity-30"
                      />
                    )}
                    <svg viewBox="0 0 400 300" className="relative w-full h-full">
                      {guide.phases.map((phase, idx) => {
                        if (idx > activePhaseIdx) return null;
                        const isCurrent = idx === activePhaseIdx;
                        return phase.strokes.map((s) => (
                          <path
                            key={`${phase.stepNumber}-${s.order}`}
                            d={s.d}
                            fill="none"
                            stroke={isCurrent ? '#1D5BD6' : '#9CA3AF'}
                            strokeWidth={isCurrent ? 2.2 : 1.5}
                            strokeDasharray={isCurrent ? '6 4' : undefined}
                            strokeLinecap="round"
                          />
                        ));
                      })}
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
