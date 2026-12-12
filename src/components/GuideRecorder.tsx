import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Plus, Undo2 } from 'lucide-react';
import { GUIDE_CATEGORIES } from '../data/subjectGuides';
import type { GuideCategory, GuidePhase, SubjectGuide } from '../types/lesson';

interface GuideRecorderProps {
  onBack: () => void;
  onSaveGuide: (guide: SubjectGuide) => void;
}

interface RecordedPhase {
  title: string;
  instruction: string;
  paths: string[];
}

const LOGICAL_WIDTH = 400;
const LOGICAL_HEIGHT = 300;

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return '';
  const step = Math.max(1, Math.floor(pts.length / 28));
  const sampled = pts.filter((_, idx) => idx === 0 || idx === pts.length - 1 || idx % step === 0);
  return sampled
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
}

export function GuideRecorder({ onBack, onSaveGuide }: GuideRecorderProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GuideCategory>('landscapes');
  const [phases, setPhases] = useState<RecordedPhase[]>([
    { title: 'Construction shapes', instruction: 'Block in the main horizon or base forms.', paths: [] },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [currentPts, setCurrentPts] = useState<{ x: number; y: number }[] | null>(null);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / LOGICAL_WIDTH, canvas.height / LOGICAL_HEIGHT);

    phases.forEach((ph, idx) => {
      ctx.strokeStyle = idx === activeIdx ? '#1D5BD6' : '#9CA3AF';
      ctx.lineWidth = idx === activeIdx ? 2.6 : 1.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const d of ph.paths) {
        ctx.stroke(new Path2D(d));
      }
    });

    if (currentPts && currentPts.length > 1) {
      ctx.strokeStyle = '#1D5BD6';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(currentPts[0].x, currentPts[0].y);
      for (let i = 1; i < currentPts.length; i++) {
        ctx.lineTo(currentPts[i].x, currentPts[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }, [phases, activeIdx, currentPts]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const toLogical = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT)),
    };
  };

  const buildGuideObject = (): SubjectGuide => {
    const formattedPhases: GuidePhase[] = phases
      .filter((p) => p.paths.length > 0)
      .map((p, i) => ({
        stepNumber: i + 1,
        title: p.title || `Step ${i + 1}`,
        instruction: p.instruction || 'Trace along the guide.',
        strokes: p.paths.map((d, sIdx) => ({ order: sIdx + 1, d })),
      }));

    return {
      id: `custom-${Date.now()}`,
      category,
      title: title.trim() || 'Untitled custom guide',
      difficulty: 'Beginner',
      durationMinutes: Math.max(5, formattedPhases.length * 4),
      summary: `Custom ${formattedPhases.length}-step ${category} guide.`,
      phases: formattedPhases,
    };
  };

  const handleCopyJson = async () => {
    const guide = buildGuideObject();
    await navigator.clipboard.writeText(JSON.stringify(guide, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleAddStep = () => {
    const nextIdx = phases.length;
    setPhases((prev) => [
      ...prev,
      { title: `Step ${nextIdx + 1}`, instruction: 'Add next layer of detail.', paths: [] },
    ]);
    setActiveIdx(nextIdx);
  };

  const totalStrokes = phases.reduce((acc, p) => acc + p.paths.length, 0);

  return (
    <div className="min-h-screen bg-[#F2F3F5] pb-12">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Guides</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={totalStrokes === 0}
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#181A1F]/12 bg-white text-xs font-medium text-[#181A1F] disabled:opacity-40 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied JSON' : 'Export JSON'}</span>
            </button>
            <button
              type="button"
              disabled={totalStrokes === 0}
              onClick={() => onSaveGuide(buildGuideObject())}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D5BD6] hover:bg-[#1648B0] disabled:opacity-40 text-white text-xs font-medium cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save guide</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Guide title (e.g. Japanese Torii Gate)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#181A1F]/12 text-sm focus:outline-none focus:border-[#1D5BD6]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GuideCategory)}
            className="px-3 py-2 rounded-xl border border-[#181A1F]/12 text-sm bg-white focus:outline-none focus:border-[#1D5BD6]"
          >
            {GUIDE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Step tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {phases.map((ph, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border shrink-0 cursor-pointer ${
                activeIdx === idx
                  ? 'bg-[#1D5BD6] text-white border-[#1D5BD6]'
                  : 'bg-white text-[#525866] border-[#181A1F]/10'
              }`}
            >
              Step {idx + 1} ({ph.paths.length})
            </button>
          ))}
          <button
            type="button"
            onClick={handleAddStep}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-dashed border-[#181A1F]/25 text-[#181A1F] shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add step</span>
          </button>
        </div>

        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Step title"
            value={phases[activeIdx].title}
            onChange={(e) => {
              const val = e.target.value;
              setPhases((prev) =>
                prev.map((p, i) => (i === activeIdx ? { ...p, title: val } : p)),
              );
            }}
            className="px-3 py-1.5 rounded-lg border border-[#181A1F]/12 text-xs"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Instruction for this step"
              value={phases[activeIdx].instruction}
              onChange={(e) => {
                const val = e.target.value;
                setPhases((prev) =>
                  prev.map((p, i) => (i === activeIdx ? { ...p, instruction: val } : p)),
                );
              }}
              className="flex-1 px-3 py-1.5 rounded-lg border border-[#181A1F]/12 text-xs"
            />
            <button
              type="button"
              disabled={phases[activeIdx].paths.length === 0}
              onClick={() =>
                setPhases((prev) =>
                  prev.map((p, i) =>
                    i === activeIdx ? { ...p, paths: p.paths.slice(0, -1) } : p,
                  ),
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-[#F8F9FA] disabled:opacity-40 cursor-pointer"
              title="Undo stroke in this step"
            >
              <Undo2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#181A1F]/12 rounded-2xl p-2 sm:p-3 max-w-3xl mx-auto">
          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#181A1F]/8">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setCurrentPts([toLogical(e)]);
              }}
              onPointerMove={(e) => {
                if (!currentPts) return;
                setCurrentPts((prev) => (prev ? [...prev, toLogical(e)] : null));
              }}
              onPointerUp={() => {
                if (!currentPts) return;
                const d = pointsToSvgPath(currentPts);
                if (d) {
                  setPhases((prev) =>
                    prev.map((p, i) =>
                      i === activeIdx ? { ...p, paths: [...p.paths, d] } : p,
                    ),
                  );
                }
                setCurrentPts(null);
              }}
              className="w-full h-full block touch-none cursor-crosshair"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
