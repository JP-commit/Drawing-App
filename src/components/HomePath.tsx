import { useState } from 'react';
import {
  Check,
  ChevronRight,
  Compass,
  Flame,
  Flag,
  Layers,
  Lock,
  Play,
  Settings,
} from 'lucide-react';
import {
  ALL_LESSONS,
  CURRICULUM_LEVELS,
  LEVEL_1_LESSONS,
  LEVEL_2_LESSONS,
  LEVEL_3_LESSONS,
} from '../data/level1Lessons';
import type { Lesson, UserProgress } from '../types/lesson';

interface HomePathProps {
  progress: UserProgress;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenGallery: () => void;
  onOpenSettings: () => void;
  onStartSkillCheck: () => void;
  onOpenSubjectGuides: () => void;
}

const LEVEL_GROUPS: Record<number, Lesson[]> = {
  1: LEVEL_1_LESSONS,
  2: LEVEL_2_LESSONS,
  3: LEVEL_3_LESSONS,
};

export function HomePath({
  progress,
  onSelectLesson,
  onOpenGallery,
  onOpenSettings,
  onStartSkillCheck,
  onOpenSubjectGuides,
}: HomePathProps) {
  const highestUnlocked = Math.max(...progress.unlockedLevels, 1);
  const [selectedLevel, setSelectedLevel] = useState<number>(highestUnlocked);

  const completedSet = new Set(progress.completedLessonIds);
  const unlockedSet = new Set(progress.unlockedLevels);

  const activeLessons = LEVEL_GROUPS[selectedLevel] ?? LEVEL_1_LESSONS;
  const nextLesson =
    ALL_LESSONS.find(
      (l) => unlockedSet.has(l.level) && !completedSet.has(l.id),
    ) ?? LEVEL_1_LESSONS[0];
  const levelCompletedCount = activeLessons.filter((l) =>
    completedSet.has(l.id),
  ).length;
  const activeLevelMeta = CURRICULUM_LEVELS.find(
    (lvl) => lvl.level === selectedLevel,
  );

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

          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F9FA] border border-[#181A1F]/8 text-xs font-medium text-[#181A1F] tabular-nums"
              title="Daily practice streak"
            >
              <Flame className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{progress.streakDays}d</span>
            </div>
            <button
              type="button"
              onClick={onOpenSubjectGuides}
              className="px-3 py-1.5 rounded-lg border border-[#1D5BD6]/30 bg-[#EBF1FC] hover:bg-[#DCE7FA] text-xs font-medium text-[#1D5BD6] transition-colors cursor-pointer"
            >
              Subject guides
            </button>
            <button
              type="button"
              onClick={onOpenGallery}
              className="px-3 py-1.5 rounded-lg border border-[#181A1F]/12 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#181A1F] transition-colors cursor-pointer"
            >
              Gallery ({progress.attempts.length})
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              title="Profile & settings"
              className="p-1.5 rounded-lg border border-[#181A1F]/12 bg-white hover:bg-[#F8F9FA] text-[#525866] hover:text-[#181A1F] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Next up banner */}
        <section className="bg-white border border-[#181A1F]/10 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#1D5BD6]">
              Level {nextLesson.level} · Next up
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

        {/* Optional Skill Check */}
        {!progress.skillCheckCompleted && (
          <section className="bg-white border border-[#181A1F]/10 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EBF1FC] text-[#1D5BD6] flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-[#181A1F]">
                  Already know the basics?
                </div>
                <div className="text-xs text-[#525866]">
                  Take a 3-task skill check to place directly into Level 2 or 3.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onStartSkillCheck}
              className="px-4 py-2 rounded-xl border border-[#181A1F]/15 hover:bg-[#F8F9FA] text-xs font-medium text-[#181A1F] shrink-0 cursor-pointer"
            >
              Take skill check
            </button>
          </section>
        )}

        {/* Guided Studios (outside regular lessons) */}
        <section className="bg-white border border-[#1D5BD6]/25 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EBF1FC] text-[#1D5BD6] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#181A1F]">
                Step-by-step subject guides
              </div>
              <div className="text-xs text-[#525866]">
                Landscapes, cities, forests, buildings, manga, characters, animals — or generate a guide from any picture.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSubjectGuides}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#EBF1FC] hover:bg-[#DCE7FA] text-xs font-medium text-[#1D5BD6] shrink-0 cursor-pointer transition-colors"
          >
            <span>Browse guides</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </section>

        {/* Level selector tabs (Levels 1-3) */}
        <section>
          <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1">
            {[1, 2, 3].map((lvl) => {
              const isUnlocked = unlockedSet.has(lvl);
              const isActive = selectedLevel === lvl;
              const meta = CURRICULUM_LEVELS.find((c) => c.level === lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#181A1F] text-white border-[#181A1F]'
                      : isUnlocked
                        ? 'bg-white text-[#181A1F] border-[#181A1F]/12 hover:bg-[#F8F9FA] cursor-pointer'
                        : 'bg-[#F8F9FA] text-[#8A909E] border-[#181A1F]/8 cursor-not-allowed'
                  }`}
                >
                  {!isUnlocked && <Lock className="w-3 h-3" />}
                  <span>
                    Level {lvl}: {meta?.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#181A1F]">
              Level {selectedLevel} · {activeLevelMeta?.title} ({levelCompletedCount}/
              {activeLessons.length} passed)
            </h2>
            <span className="text-xs text-[#525866]">
              Pass the checkpoint to unlock Level {selectedLevel + 1}
            </span>
          </div>

          <div className="bg-white border border-[#181A1F]/10 rounded-2xl divide-y divide-[#181A1F]/8 overflow-hidden">
            {activeLessons.map((lesson) => {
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
            {CURRICULUM_LEVELS.map((lvl) => {
              const isUnlocked = unlockedSet.has(lvl.level);
              return (
                <div
                  key={lvl.level}
                  className={`rounded-xl p-4 border ${
                    isUnlocked
                      ? 'bg-white border-[#1D5BD6]/30'
                      : 'bg-[#F8F9FA] border-[#181A1F]/8 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#525866] font-mono-num">
                      Level {lvl.level} · {lvl.estimate}
                    </span>
                    {!isUnlocked && (
                      <Lock className="w-3.5 h-3.5 text-[#8A909E]" />
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[#181A1F] mt-1">
                    {lvl.title}
                  </div>
                  <div className="text-xs text-[#525866] mt-1">{lvl.skills}</div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
