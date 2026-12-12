import { useEffect, useState } from 'react';
import { ArrowLeft, Camera, Pencil, RotateCcw } from 'lucide-react';
import type { Lesson } from '../types/lesson';

interface LessonDemoProps {
  lesson: Lesson;
  onBack: () => void;
  onStartPractice: () => void;
  onStartPaperUpload: () => void;
}

export function LessonDemo({
  lesson,
  onBack,
  onStartPractice,
  onStartPaperUpload,
}: LessonDemoProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [playKey, setPlayKey] = useState(0);

  useEffect(() => {
    setActiveStep(0);
    const total = lesson.guideStrokes.length;
    if (total === 0) return;

    let step = 0;
    const interval = window.setInterval(() => {
      step += 1;
      if (step >= total) {
        setActiveStep(total);
        window.clearInterval(interval);
      } else {
        setActiveStep(step);
      }
    }, 1100);

    return () => window.clearInterval(interval);
  }, [lesson, playKey]);

  const handleReplay = () => {
    setPlayKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col">
      <header className="bg-white border-b border-[#181A1F]/8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Lessons</span>
          </button>
          <span className="text-xs font-medium text-[#1D5BD6]">
            Step 1 · Watch demo
          </span>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col gap-5">
        <div>
          <div className="text-xs text-[#525866]">
            Lesson {lesson.order} · {lesson.skillTag}
          </div>
          <h1 className="text-2xl font-semibold text-[#181A1F] mt-0.5">
            {lesson.title}
          </h1>
          <p className="text-sm text-[#525866] mt-1">{lesson.summary}</p>
        </div>

        {/* Animated SVG stroke demonstration */}
        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-4 sm:p-6">
          <div className="aspect-[4/3] w-full bg-[#FAFBFD] border border-[#181A1F]/8 rounded-xl relative overflow-hidden flex items-center justify-center">
            <svg
              key={playKey}
              viewBox="0 0 400 300"
              className="w-full h-full"
              aria-label="Animated stroke demonstration"
            >
              {/* Faint grid */}
              <defs>
                <pattern
                  id="demo-grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(24,26,31,0.04)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="400" height="300" fill="url(#demo-grid)" />

              {/* Base faint guide */}
              {lesson.guideStrokes.map((stroke) => (
                <path
                  key={`base-${stroke.order}`}
                  d={stroke.d}
                  fill="none"
                  stroke="#1D5BD6"
                  strokeOpacity={0.14}
                  strokeWidth={2.5}
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
              ))}

              {/* Animated strokes */}
              {lesson.guideStrokes.map((stroke, idx) => {
                const isRevealed = idx <= activeStep;
                const isCurrent = idx === activeStep;
                return (
                  <path
                    key={`anim-${stroke.order}`}
                    d={stroke.d}
                    fill="none"
                    stroke={isCurrent ? '#1D5BD6' : '#181A1F'}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={100}
                    style={{
                      strokeDasharray: 100,
                      strokeDashoffset: isRevealed ? 0 : 100,
                      transition: 'stroke-dashoffset 0.9s ease-out, stroke 0.3s ease',
                    }}
                  />
                );
              })}
            </svg>

            <button
              type="button"
              onClick={handleReplay}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 border border-[#181A1F]/12 text-xs font-medium text-[#181A1F] hover:bg-[#F8F9FA] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          </div>

          <div className="mt-3 text-xs text-[#525866] font-mono-num">
            {activeStep < lesson.guideStrokes.length
              ? `Stroke ${activeStep + 1} of ${lesson.guideStrokes.length}: ${
                  lesson.guideStrokes[activeStep]?.hint ?? ''
                }`
              : 'All strokes shown — ready to trace'}
          </div>
        </div>

        {/* Technique tips */}
        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-[#181A1F]">Key technique</h2>
          <ul className="mt-2.5 space-y-2">
            {lesson.tips.map((tip) => (
              <li key={tip} className="text-sm text-[#525866] flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D5BD6] mt-2 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pb-4 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onStartPractice}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
            <span>Practise on canvas</span>
          </button>

          <button
            type="button"
            onClick={onStartPaperUpload}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#181A1F]/15 hover:bg-[#F8F9FA] text-[#181A1F] text-sm font-medium transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Upload paper drawing</span>
          </button>
        </div>
      </main>
    </div>
  );
}
