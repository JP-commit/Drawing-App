import { ArrowRight, CheckCircle2, Repeat, Wrench } from 'lucide-react';
import type { AttemptRecord, Lesson } from '../types/lesson';

interface FeedbackCompareProps {
  lesson: Lesson;
  currentAttempt: AttemptRecord;
  previousAttempt: AttemptRecord | null;
  hasNextLesson: boolean;
  onRedraw: () => void;
  onNextLesson: () => void;
  onBackToPath: () => void;
}

export function FeedbackCompare({
  lesson,
  currentAttempt,
  previousAttempt,
  hasNextLesson,
  onRedraw,
  onNextLesson,
  onBackToPath,
}: FeedbackCompareProps) {
  const { feedback } = currentAttempt;

  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col">
      <header className="bg-white border-b border-[#181A1F]/8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToPath}
            className="text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            All lessons
          </button>
          <span className="text-xs font-medium text-[#1D5BD6]">
            Step 4 · Feedback & compare
          </span>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <div className="text-xs text-[#525866]">
            {lesson.title} · Attempt {currentAttempt.attemptNumber}
          </div>
          <h1 className="text-2xl font-semibold text-[#181A1F] mt-0.5">
            {feedback.passed
              ? 'Solid control — ready for the next drill'
              : 'Good start — apply these fixes on a redraw'}
          </h1>
        </div>

        {/* Before & After or single drawing */}
        <div
          className={`grid gap-4 ${
            previousAttempt ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {previousAttempt && (
            <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-3">
              <div className="text-xs font-medium text-[#525866] mb-2 px-1">
                Before · Attempt {previousAttempt.attemptNumber}
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#181A1F]/8 bg-white">
                <img
                  src={previousAttempt.imageDataUrl}
                  alt={`Attempt ${previousAttempt.attemptNumber}`}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          )}

          <div className="bg-white border border-[#1D5BD6]/30 rounded-2xl p-3">
            <div className="text-xs font-medium text-[#1D5BD6] mb-2 px-1">
              {previousAttempt ? 'After · ' : ''}Attempt {currentAttempt.attemptNumber}
            </div>
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#181A1F]/8 bg-white">
              <img
                src={currentAttempt.imageDataUrl}
                alt={`Attempt ${currentAttempt.attemptNumber}`}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* 1 Strength + up to 2 Fixes (no 0-100 score) */}
        <div className="space-y-3">
          <div className="bg-white border border-[#1F7A54]/25 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1F7A54] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#1F7A54]">
                What worked
              </div>
              <p className="text-sm text-[#181A1F] mt-1 leading-relaxed">
                {feedback.strength}
              </p>
            </div>
          </div>

          {feedback.fixes.map((fix, idx) => (
            <div
              key={fix}
              className="bg-white border border-[#B45309]/25 rounded-2xl p-4 sm:p-5 flex items-start gap-3"
            >
              <Wrench className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#B45309]">
                  Fix {feedback.fixes.length > 1 ? idx + 1 : ''}
                </div>
                <p className="text-sm text-[#181A1F] mt-1 leading-relaxed">
                  {fix}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 pb-8">
          <button
            type="button"
            onClick={onRedraw}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              feedback.passed
                ? 'bg-white border border-[#181A1F]/15 text-[#181A1F] hover:bg-[#F8F9FA]'
                : 'bg-[#1D5BD6] hover:bg-[#1648B0] text-white'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>Redraw and compare</span>
          </button>

          {hasNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                feedback.passed
                  ? 'bg-[#1D5BD6] hover:bg-[#1648B0] text-white'
                  : 'bg-white border border-[#181A1F]/15 text-[#181A1F] hover:bg-[#F8F9FA]'
              }`}
            >
              <span>Next lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
