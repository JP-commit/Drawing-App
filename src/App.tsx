import { useState } from 'react';
import { DrawingCanvas } from './components/DrawingCanvas';
import { FeedbackCompare } from './components/FeedbackCompare';
import { HomePath } from './components/HomePath';
import { LessonDemo } from './components/LessonDemo';
import { ProgressGallery } from './components/ProgressGallery';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LEVEL_1_LESSONS } from './data/level1Lessons';
import type { AttemptRecord, DrawnStroke, Lesson, UserProgress } from './types/lesson';
import { analyzeDrawing } from './utils/geometryFeedback';
import { loadProgress, recordAttempt, saveProgress } from './utils/storage';

type Screen =
  | { name: 'welcome' }
  | { name: 'home' }
  | { name: 'demo'; lesson: Lesson }
  | { name: 'canvas'; lesson: Lesson; attemptNumber: number }
  | {
      name: 'feedback';
      lesson: Lesson;
      currentAttempt: AttemptRecord;
      previousAttempt: AttemptRecord | null;
    }
  | { name: 'gallery' };

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>(() =>
    loadProgress().guestStarted ? { name: 'home' } : { name: 'welcome' },
  );

  const handleStartGuest = () => {
    const next: UserProgress = { ...progress, guestStarted: true };
    setProgress(next);
    saveProgress(next);
    setScreen({ name: 'home' });
  };

  const handleSelectLesson = (lesson: Lesson) => {
    setScreen({ name: 'demo', lesson });
  };

  const getAttemptsForLesson = (lessonId: string) =>
    progress.attempts.filter((a) => a.lessonId === lessonId);

  const handleStartPractice = (lesson: Lesson) => {
    const existing = getAttemptsForLesson(lesson.id);
    setScreen({
      name: 'canvas',
      lesson,
      attemptNumber: existing.length + 1,
    });
  };

  const handleSubmitDrawing = (
    lesson: Lesson,
    attemptNumber: number,
    strokes: DrawnStroke[],
    imageDataUrl: string,
  ) => {
    const feedback = analyzeDrawing(lesson, strokes);
    const previousAttempt = getAttemptsForLesson(lesson.id)[0] ?? null;

    const currentAttempt: AttemptRecord = {
      id: `${lesson.id}-${Date.now()}`,
      lessonId: lesson.id,
      attemptNumber,
      createdAt: new Date().toISOString(),
      imageDataUrl,
      strokeCount: strokes.filter((s) => s.tool !== 'eraser').length,
      feedback,
    };

    const nextProgress = recordAttempt(progress, currentAttempt);
    setProgress(nextProgress);
    setScreen({
      name: 'feedback',
      lesson,
      currentAttempt,
      previousAttempt,
    });
  };

  if (screen.name === 'welcome') {
    return (
      <WelcomeScreen
        onStart={handleStartGuest}
        hasProgress={progress.attempts.length > 0}
      />
    );
  }

  if (screen.name === 'home') {
    return (
      <HomePath
        progress={progress}
        onSelectLesson={handleSelectLesson}
        onOpenGallery={() => setScreen({ name: 'gallery' })}
      />
    );
  }

  if (screen.name === 'demo') {
    return (
      <LessonDemo
        lesson={screen.lesson}
        onBack={() => setScreen({ name: 'home' })}
        onStartPractice={() => handleStartPractice(screen.lesson)}
      />
    );
  }

  if (screen.name === 'canvas') {
    return (
      <DrawingCanvas
        lesson={screen.lesson}
        attemptNumber={screen.attemptNumber}
        onBackToDemo={() => setScreen({ name: 'demo', lesson: screen.lesson })}
        onSubmitDrawing={(strokes, dataUrl) =>
          handleSubmitDrawing(screen.lesson, screen.attemptNumber, strokes, dataUrl)
        }
      />
    );
  }

  if (screen.name === 'feedback') {
    const currentIdx = LEVEL_1_LESSONS.findIndex((l) => l.id === screen.lesson.id);
    const nextLesson =
      currentIdx >= 0 && currentIdx < LEVEL_1_LESSONS.length - 1
        ? LEVEL_1_LESSONS[currentIdx + 1]
        : null;

    return (
      <FeedbackCompare
        lesson={screen.lesson}
        currentAttempt={screen.currentAttempt}
        previousAttempt={screen.previousAttempt}
        hasNextLesson={Boolean(nextLesson)}
        onRedraw={() =>
          setScreen({
            name: 'canvas',
            lesson: screen.lesson,
            attemptNumber: screen.currentAttempt.attemptNumber + 1,
          })
        }
        onNextLesson={() => {
          if (nextLesson) {
            setScreen({ name: 'demo', lesson: nextLesson });
          } else {
            setScreen({ name: 'home' });
          }
        }}
        onBackToPath={() => setScreen({ name: 'home' })}
      />
    );
  }

  return (
    <ProgressGallery
      progress={progress}
      onBack={() => setScreen({ name: 'home' })}
      onOpenLesson={(lesson) => setScreen({ name: 'demo', lesson })}
    />
  );
}

export default App;
