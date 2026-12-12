import { Check, ChevronRight, Flame, Flag, Lock, Play } from 'lucide-react';
import { CURRICULUM_LEVELS, LEVEL_1_LESSONS } from '../data/level1Lessons';
import type { Lesson, UserProgress } from '../types/lesson';

interface HomePathProps {
  progress: UserProgress;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenGallery: () => void;
}

export function HomePath({ progress, onSelectLesson, onOpenGallery }: HomePathProps) {
  const completedSet = new Set(progress.completedLessonIds);
  const nextLesson =
    LEVEL_1_LESSONS.find((l) => !completedSet.has(l.id)) ?? LEVEL_1_LESSONS[0];
  const completedCount = LEVEL_1_LESSONS.filter((l) => completedSet.has(l.id)).length;

  return (
    <div className="min-h-screen bg-[#F2F3F5] pb-16">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#181A1F] text-white flex items-center justify-center font-medium text-xs">
              D
            </div>
            <span className="font-semibold text-[#181A1F] text-sm sm:text-base">
              Draftline
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F9FA] border border-[#181A1F]/8 text-xs font-medium text-[#181A1F] tabular-nums"
              title="Daily practice streak"
            >
              <Flame className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{progress.streakDays}d</span>
            </div>
            <button
              type="button"
              onClick={onOpenGallery}
              className="px-3 py-1.5 rounded-lg border border-[#181A1F]/12 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#181A1F] transition-colors cursor-pointer"
            >
              Gallery ({progress.attempts.length})
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        {/* Next up banner */}
        <section className="bg-white border border-[#181A1F]/10 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#1D5BD6]">
              Level 1 · First marks ({completedCount}/{LEVEL_1_LESSONS.length} passed)
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#181A1F] mt-1">
              {nextLesson.order}. {nextLesson.title}
            </h1>
            <p className="text-sm text-[#525866] mt-1">{nextLesson.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelectLesson(nextLesson)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] text-white text-sm font-medium shrink-0 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Continue</span>
          </button>
        </section>

        {/* Level 1 lesson path */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#181A1F]">
              Level 1 lesson path
            </h2>
            <span className="text-xs text-[#525866]">
              Pass the checkpoint to unlock Level 2
            </span>
          </div>

          <div className="bg-white border border-[#181A1F]/10 rounded-2xl divide-y divide-[#181A1F]/8 overflow-hidden">
            {LEVEL_1_LESSONS.map((lesson) => {
              const isDone = completedSet.has(lesson.id);
              const isNext = lesson.id === nextLesson.id;
              const attemptsForLesson = progress.attempts.filter(
                (a) => a.lessonId === lesson.id,
              ).length;

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onSelectLesson(lesson)}
                  className="w-full text-left px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono-num shrink-0 border ${
                        isDone
                          ? 'bg-[#1F7A54]/10 border-[#1F7A54]/25 text-[#1F7A54]'
                          : isNext
                            ? 'bg-[#1D5BD6] border-[#1D5BD6] text-white'
                            : 'bg-[#F8F9FA] border-[#181A1F]/10 text-[#525866]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-4 h-4" strokeWidth={2.2} />
                      ) : lesson.isCheckpoint ? (
                        <Flag className="w-3.5 h-3.5" />
                      ) : (
                        lesson.order
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#181A1F] truncate">
                          {lesson.title}
                        </span>
                        {lesson.isCheckpoint && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#EBF1FC] text-[#1D5BD6] shrink-0">
                            Checkpoint
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#525866] mt-0.5 truncate">
                        {lesson.skillTag} · {lesson.durationMinutes} min
                        {attemptsForLesson > 0
                          ? ` · ${attemptsForLesson} attempt${attemptsForLesson > 1 ? 's' : ''}`
                          : ''}
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#8A909E] shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Full 6-level curriculum roadmap */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#181A1F]">
              Full curriculum
            </h2>
            <span className="text-xs text-[#525866]">
              Style tracks unlock at Level 4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CURRICULUM_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className={`rounded-xl p-4 border ${
                  lvl.unlocked
                    ? 'bg-white border-[#1D5BD6]/30'
                    : 'bg-[#F8F9FA] border-[#181A1F]/8 opacity-80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#525866] font-mono-num">
                    Level {lvl.level} · {lvl.estimate}
                  </span>
                  {!lvl.unlocked && (
                    <Lock className="w-3.5 h-3.5 text-[#8A909E]" />
                  )}
                </div>
                <div className="text-sm font-semibold text-[#181A1F] mt-1">
                  {lvl.title}
                </div>
                <div className="text-xs text-[#525866] mt-1">{lvl.skills}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
