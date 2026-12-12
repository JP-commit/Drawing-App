import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { LEVEL_1_LESSONS } from '../data/level1Lessons';
import type { Lesson, UserProgress } from '../types/lesson';

interface ProgressGalleryProps {
  progress: UserProgress;
  onBack: () => void;
  onOpenLesson: (lesson: Lesson) => void;
}

export function ProgressGallery({
  progress,
  onBack,
  onOpenLesson,
}: ProgressGalleryProps) {
  const lessonMap = new Map(LEVEL_1_LESSONS.map((l) => [l.id, l]));

  return (
    <div className="min-h-screen bg-[#F2F3F5] pb-12">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to path</span>
          </button>
          <span className="text-xs font-medium text-[#181A1F]">
            Progress & gallery
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-[#181A1F]/10 rounded-xl p-4">
            <div className="text-xs text-[#525866]">Lessons passed</div>
            <div className="text-2xl font-semibold text-[#181A1F] mt-1 font-mono-num">
              {progress.completedLessonIds.length}/{LEVEL_1_LESSONS.length}
            </div>
          </div>
          <div className="bg-white border border-[#181A1F]/10 rounded-xl p-4">
            <div className="text-xs text-[#525866]">Saved drawings</div>
            <div className="text-2xl font-semibold text-[#181A1F] mt-1 font-mono-num">
              {progress.attempts.length}
            </div>
          </div>
          <div className="bg-white border border-[#181A1F]/10 rounded-xl p-4">
            <div className="text-xs text-[#525866]">Daily streak</div>
            <div className="text-2xl font-semibold text-[#181A1F] mt-1 font-mono-num">
              {progress.streakDays}d
            </div>
          </div>
        </div>

        {progress.attempts.length === 0 ? (
          <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-8 text-center">
            <p className="text-sm text-[#525866]">
              No saved drawings yet. Complete a lesson to see your attempts here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {progress.attempts.map((attempt) => {
              const lesson = lessonMap.get(attempt.lessonId);
              return (
                <div
                  key={attempt.id}
                  className="bg-white border border-[#181A1F]/10 rounded-2xl p-3.5 flex flex-col gap-3"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#181A1F]/8 bg-white">
                    <img
                      src={attempt.imageDataUrl}
                      alt={lesson?.title ?? 'Drawing attempt'}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium text-[#181A1F]">
                        {lesson?.title ?? attempt.lessonId}
                      </div>
                      <div className="text-xs text-[#525866] mt-0.5">
                        Attempt {attempt.attemptNumber} ·{' '}
                        {new Date(attempt.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    {attempt.feedback.passed && (
                      <CheckCircle2 className="w-4 h-4 text-[#1F7A54] shrink-0 mt-0.5" />
                    )}
                  </div>
                  {lesson && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson)}
                      className="text-xs font-medium text-[#1D5BD6] hover:underline text-left cursor-pointer"
                    >
                      Practice again
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
