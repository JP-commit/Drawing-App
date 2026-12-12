import { useCallback, useEffect, useRef, useState } from 'react';
import getStroke from 'perfect-freehand';
import {
  ArrowLeft,
  Check,
  Eraser,
  Eye,
  PenTool,
  Pencil,
  Redo2,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { BrushTool, DrawnStroke, Lesson, StrokePoint } from '../types/lesson';

interface DrawingCanvasProps {
  lesson: Lesson;
  attemptNumber: number;
  onBackToDemo: () => void;
  onSubmitDrawing: (strokes: DrawnStroke[], imageDataUrl: string) => void;
}

const LOGICAL_WIDTH = 400;
const LOGICAL_HEIGHT = 300;

const BRUSH_SIZES = [
  { label: 'Fine', value: 3 },
  { label: 'Medium', value: 5.5 },
  { label: 'Bold', value: 9 },
];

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

function defaultOpacityForAttempt(attemptNumber: number): number {
  if (attemptNumber <= 1) return 65;
  if (attemptNumber === 2) return 30;
  return 0;
}

export function DrawingCanvas({
  lesson,
  attemptNumber,
  onBackToDemo,
  onSubmitDrawing,
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);
  const [redoStack, setRedoStack] = useState<DrawnStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<DrawnStroke | null>(null);

  const [tool, setTool] = useState<BrushTool>('pen');
  const [brushSize, setBrushSize] = useState<number>(5.5);
  const [guideOpacity, setGuideOpacity] = useState<number>(() =>
    defaultOpacityForAttempt(attemptNumber),
  );

  useEffect(() => {
    setGuideOpacity(defaultOpacityForAttempt(attemptNumber));
    setStrokes([]);
    setRedoStack([]);
    setActiveStroke(null);
  }, [lesson.id, attemptNumber]);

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

      const scaleX = canvas.width / LOGICAL_WIDTH;
      const scaleY = canvas.height / LOGICAL_HEIGHT;
      ctx.scale(scaleX, scaleY);

      const toDraw = current ? [...allStrokes, current] : allStrokes;

      for (const stroke of toDraw) {
        if (stroke.points.length === 0) continue;

        const inputPoints = stroke.points.map((p) => [p.x, p.y, p.pressure]);
        const outline = getStroke(inputPoints, {
          size: stroke.tool === 'eraser' ? stroke.size * 2.4 : stroke.size,
          thinning: stroke.tool === 'eraser' ? 0 : stroke.tool === 'pencil' ? 0.65 : 0.55,
          smoothing: 0.5,
          streamline: 0.45,
          simulatePressure: stroke.points.every((p) => p.pressure === 0.5),
        });

        const pathStr = getSvgPathFromStroke(outline);
        if (!pathStr) continue;
        const path = new Path2D(pathStr);

        ctx.fillStyle = stroke.tool === 'eraser' ? '#FFFFFF' : stroke.color;
        ctx.globalAlpha = stroke.tool === 'pencil' ? 0.78 : 1;
        ctx.fill(path);
      }

      ctx.restore();
    },
    [],
  );

  useEffect(() => {
    renderCanvas(strokes, activeStroke);
  }, [strokes, activeStroke, renderCanvas]);

  useEffect(() => {
    const onResize = () => renderCanvas(strokes, activeStroke);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [strokes, activeStroke, renderCanvas]);

  const toLogicalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
    const pressure = e.pressure && e.pressure > 0 ? e.pressure : 0.5;
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, x)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, y)),
      pressure,
      t: performance.now(),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toLogicalPoint(e);
    const color = tool === 'pencil' ? '#4B5563' : '#181A1F';
    setActiveStroke({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      points: [pt],
      tool,
      size: brushSize,
      color,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStroke) return;
    const pt = toLogicalPoint(e);
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null,
    );
  };

  const finishStroke = () => {
    if (!activeStroke) return;
    setStrokes((prev) => [...prev, activeStroke]);
    setRedoStack([]);
    setActiveStroke(null);
  };

  const handleUndo = () => {
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [last, ...r]);
      return prev.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const [first, ...rest] = prev;
      setStrokes((s) => [...s, first]);
      return rest;
    });
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    setStrokes([]);
    setRedoStack([]);
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas ? canvas.toDataURL('image/png') : '';
    onSubmitDrawing(strokes, dataUrl);
  };

  const inkCount = strokes.filter((s) => s.tool !== 'eraser').length;

  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col">
      {/* Top header */}
      <header className="bg-white border-b border-[#181A1F]/8 shrink-0">
        <div className="max-w-5xl mx-auto px-4 h-13 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToDemo}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Demo</span>
          </button>

          <div className="text-center min-w-0">
            <div className="text-xs font-medium text-[#1D5BD6]">
              {attemptNumber >= 3 ? 'Step 3 · Draw unaided' : 'Step 2 · Trace & draw'} · Attempt {attemptNumber}
            </div>
            <div className="text-sm font-semibold text-[#181A1F] truncate">
              {lesson.title}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={inkCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D5BD6] hover:bg-[#1648B0] disabled:bg-[#181A1F]/15 disabled:text-[#8A909E] text-white text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Get feedback</span>
          </button>
        </div>
      </header>

      {/* Main studio area */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 flex flex-col md:flex-row gap-4 items-center md:items-start justify-center">
        {/* Desktop left rail / Mobile bottom toolbar */}
        <aside className="order-2 md:order-1 w-full md:w-52 bg-white border border-[#181A1F]/10 rounded-2xl p-3 flex md:flex-col gap-3 justify-between shrink-0">
          {/* Tools */}
          <div className="flex md:flex-col gap-1.5">
            <div className="hidden md:block text-[11px] font-medium text-[#8A909E] px-1 mb-0.5">
              Tools
            </div>
            <div className="flex md:grid md:grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'pen', label: 'Pen', icon: PenTool },
                  { id: 'pencil', label: 'Pencil', icon: Pencil },
                  { id: 'eraser', label: 'Eraser', icon: Eraser },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTool(item.id)}
                    title={item.label}
                    className={`flex flex-col items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EBF1FC] border-[#1D5BD6]/40 text-[#1D5BD6]'
                        : 'bg-[#F8F9FA] border-transparent text-[#525866] hover:text-[#181A1F]'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div className="hidden sm:flex md:flex-col gap-1.5">
            <div className="hidden md:block text-[11px] font-medium text-[#8A909E] px-1">
              Size
            </div>
            <div className="flex gap-1.5">
              {BRUSH_SIZES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setBrushSize(s.value)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    brushSize === s.value
                      ? 'bg-[#181A1F] text-white border-[#181A1F]'
                      : 'bg-[#F8F9FA] text-[#525866] border-transparent hover:text-[#181A1F]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Guide opacity */}
          <div className="flex flex-col gap-1 min-w-[110px] md:min-w-0">
            <div className="flex items-center justify-between text-[11px] text-[#525866] px-0.5">
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3 h-3" />
                <span>Guide</span>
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
              aria-label="Guide opacity"
              className="w-full accent-[#1D5BD6] cursor-pointer"
            />
          </div>

          {/* Undo / Redo / Clear */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={strokes.length === 0}
              title="Undo"
              className="flex-1 p-2 rounded-xl bg-[#F8F9FA] hover:bg-[#ECEEF2] disabled:opacity-40 text-[#181A1F] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              title="Redo"
              className="flex-1 p-2 rounded-xl bg-[#F8F9FA] hover:bg-[#ECEEF2] disabled:opacity-40 text-[#181A1F] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={strokes.length === 0}
              title="Clear sheet"
              className="flex-1 p-2 rounded-xl bg-[#F8F9FA] hover:bg-red-50 hover:text-red-700 disabled:opacity-40 text-[#525866] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Drawing sheet */}
        <div className="order-1 md:order-2 flex-1 w-full max-w-3xl">
          <div className="bg-white border border-[#181A1F]/12 rounded-2xl p-2 sm:p-3 shadow-xs">
            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#181A1F]/8 bg-white">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishStroke}
                onPointerCancel={finishStroke}
                className="w-full h-full block touch-none cursor-crosshair"
              />

              {/* Non-interactive SVG tracing guide overlay */}
              {guideOpacity > 0 && (
                <svg
                  viewBox="0 0 400 300"
                  className="absolute inset-0 w-full h-full pointer-events-none select-none"
                  style={{ opacity: guideOpacity / 100 }}
                >
                  {lesson.guideStrokes.map((g) => (
                    <path
                      key={g.order}
                      d={g.d}
                      fill="none"
                      stroke="#1D5BD6"
                      strokeWidth={2.2}
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                    />
                  ))}
                </svg>
              )}
            </div>
          </div>

          <div className="mt-2 px-1 flex items-center justify-between text-xs text-[#525866]">
            <span>
              {guideOpacity === 0
                ? 'Guide hidden — draw from memory'
                : 'Trace along the dashed blueprint guides'}
            </span>
            <span className="font-mono-num">{inkCount} strokes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
