import { useState } from 'react';
import { ArrowRight, SkipForward } from 'lucide-react';
import { LEVEL_1_LESSONS, LEVEL_2_LESSONS, LEVEL_3_LESSONS } from '../data/level1Lessons';
import type { DrawnStroke } from '../types/lesson';
import { analyzeDrawing } from '../utils/geometryFeedback';
import { DrawingCanvas } from './DrawingCanvas';

interface SkillCheckProps {
  onComplete: (unlockedLevels: number[]) => void;
  onSkip: () => void;
}

const CHECK_TASKS = [
  {
    lesson: LEVEL_1_LESSONS[10], // Level 1 checkpoint
    prompt: 'Task 1 of 3 · Line control & ellipses',
  },
  {
    lesson: LEVEL_2_LESSONS[4], // Level 2 checkpoint
    prompt: 'Task 2 of 3 · Seeing & still life proportions',
  },
  {
    lesson: LEVEL_3_LESSONS[1], // 2-point perspective box
    prompt: 'Task 3 of 3 · 3D form & perspective',
  },
];

export function SkillCheck({ onComplete, onSkip }: SkillCheckProps) {
  const [step, setStep] = useState(0);
  const [passedFlags, setPassedFlags] = useState<boolean[]>([]);

  const current = CHECK_TASKS[step];

  const handleTaskSubmit = (strokes: DrawnStroke[]) => {
    const feedback = analyzeDrawing(current.lesson, strokes);
    const nextFlags = [...passedFlags, feedback.passed];

    if (step + 1 < CHECK_TASKS.length) {
      setPassedFlags(nextFlags);
      setStep(step + 1);
      return;
    }

    const unlocked = [1];
    if (nextFlags[0]) unlocked.push(2);
    if (nextFlags[0] && nextFlags[1]) unlocked.push(3);
    onComplete(unlocked);
  };

  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col">
      <div className="bg-[#181A1F] text-white px-4 py-2.5 flex items-center justify-between text-xs">
        <span>Skill check · {current.prompt}</span>
        <button
          type="button"
          onClick={onSkip}
          className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
        >
          <span>Skip to Level 1</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      <DrawingCanvas
        lesson={current.lesson}
        attemptNumber={1}
        onBackToDemo={onSkip}
        onSubmitDrawing={(strokes) => handleTaskSubmit(strokes)}
      />

      <div className="bg-white border-t border-[#181A1F]/8 px-4 py-2 text-center text-xs text-[#525866] flex items-center justify-center gap-1.5">
        <span>Draw the guide above and tap Get feedback to advance</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </div>
  );
}
