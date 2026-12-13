import { useState } from 'react';
import { ArrowLeft, ImagePlus, Layers, Plus } from 'lucide-react';
import { GUIDE_CATEGORIES, SUBJECT_GUIDES } from '../data/subjectGuides';
import type { GuideCategory, SubjectGuide } from '../types/lesson';

interface SubjectGuidesProps {
  customGuides: SubjectGuide[];
  onBack: () => void;
  onSelectGuide: (guide: SubjectGuide) => void;
  onOpenRecorder: () => void;
  onOpenGenerator: () => void;
}

export function SubjectGuides({
  customGuides,
  onBack,
  onSelectGuide,
  onOpenRecorder,
  onOpenGenerator,
}: SubjectGuidesProps) {
  const [category, setCategory] = useState<GuideCategory | 'all'>('all');

  const allGuides = [...customGuides, ...SUBJECT_GUIDES];
  const filtered =
    category === 'all'
      ? allGuides
      : allGuides.filter((g) => g.category === category);

  return (
    <div className="min-h-screen bg-[#F2F3F5] pb-16">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Curriculum</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenGenerator}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1D5BD6]/35 bg-[#EBF1FC] hover:bg-[#DCE7FA] text-[#1D5BD6] text-xs font-medium cursor-pointer transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>From picture</span>
            </button>
            <button
              type="button"
              onClick={onOpenRecorder}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D5BD6] hover:bg-[#1648B0] text-white text-xs font-medium cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record guide</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div>
          <div className="text-xs font-medium text-[#1D5BD6]">
            Guided studios · Outside regular lessons
          </div>
          <h1 className="text-2xl font-semibold text-[#181A1F] mt-0.5">
            Step-by-step subject guides
          </h1>
          <p className="text-sm text-[#525866] mt-1">
            Watch how complex subjects are built from simple shapes, then trace and draw each phase at your own pace.
          </p>
        </div>

        {/* Category pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {GUIDE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#181A1F] text-white border-[#181A1F]'
                    : 'bg-white text-[#525866] border-[#181A1F]/10 hover:text-[#181A1F]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Grid of guides */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((guide) => {
            const isCustom = customGuides.some((c) => c.id === guide.id);
            return (
              <button
                key={guide.id}
                type="button"
                onClick={() => onSelectGuide(guide)}
                className="bg-white border border-[#181A1F]/10 hover:border-[#1D5BD6]/40 rounded-2xl p-4 text-left flex flex-col gap-3 transition-colors cursor-pointer"
              >
                {/* Reference artwork or SVG preview */}
                <div className="aspect-[4/3] w-full rounded-xl bg-[#FAFBFD] border border-[#181A1F]/8 overflow-hidden flex items-center justify-center">
                  {guide.referenceImageUrl ? (
                    <img
                      src={guide.referenceImageUrl}
                      alt={guide.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <svg viewBox="0 0 400 300" className="w-full h-full">
                      {guide.phases.map((phase, pIdx) =>
                        phase.strokes.map((s) => (
                          <path
                            key={`${phase.stepNumber}-${s.order}`}
                            d={s.d}
                            fill="none"
                            stroke={pIdx === 0 ? '#9CA3AF' : '#181A1F'}
                            strokeWidth={pIdx === 0 ? 1.5 : 2.2}
                            strokeDasharray={pIdx === 0 ? '4 4' : undefined}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )),
                      )}
                    </svg>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#1D5BD6] capitalize">
                      {guide.category} · {guide.difficulty}
                    </span>
                    <span className="text-xs text-[#525866] font-mono-num inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      {guide.phases.length} steps
                    </span>
                  </div>
                  <div className="text-base font-semibold text-[#181A1F] mt-1 flex items-center gap-2">
                    <span>{guide.title}</span>
                    {isCustom && (
                      <span className="text-xs px-2 py-0.5 rounded-md bg-[#EBF1FC] text-[#1D5BD6]">
                        Custom
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#525866] mt-1 line-clamp-2">
                    {guide.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
