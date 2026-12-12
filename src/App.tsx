import { useState } from 'react';
import { DrawingCanvas } from './components/DrawingCanvas';
import { FeedbackCompare } from './components/FeedbackCompare';
import { GuideGenerator } from './components/GuideGenerator';
import { GuideRecorder } from './components/GuideRecorder';
import { GuideStudio } from './components/GuideStudio';
import { HomePath } from './components/HomePath';
import { LessonDemo } from './components/LessonDemo';
import { PaperUpload } from './components/PaperUpload';
import { ProfileSettings } from './components/ProfileSettings';
import { ProgressGallery } from './components/ProgressGallery';
import { SkillCheck } from './components/SkillCheck';
import { SubjectGuides } from './components/SubjectGuides';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ALL_LESSONS } from './data/level1Lessons';
import type {
  AttemptRecord,
  DrawnStroke,
  Lesson,
  LessonFeedback,
  SubjectGuide,
  UserProgress,
  UserSettings,
} from './types/lesson';
import { analyzeDrawing } from './utils/geometryFeedback';
import {
  clearAllProgress,
  loadCustomGuides,
  loadProgress,
  recordAttempt,
  saveCustomGuide,
  saveProgress,
} from './utils/storage';

type Screen =
  | { name: 'welcome' }
  | { name: 'home' }
  | { name: 'skillcheck' }
  | { name: 'guides' }
  | { name: 'guide-studio'; guide: SubjectGuide }
  | { name: 'guide-recorder' }
  | { name: 'guide-generator' }
  | { name: 'demo'; lesson: Lesson }
  | { name: 'canvas'; lesson: Lesson; attemptNumber: number }
  | { name: 'paper'; lesson: Lesson; attemptNumber: number }
  | {
      name: 'feedback';
      lesson: Lesson;
      currentAttempt: AttemptRecord;
      previousAttempt: AttemptRecord | null;
    }
  | { name: 'gallery' }
  | { name: 'settings' };

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [customGuides, setCustomGuides] = useState<SubjectGuide[]>(() =>
    loadCustomGuides(),
  );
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

  const handleStartPaperUpload = (lesson: Lesson) => {
    const existing = getAttemptsForLesson(lesson.id);
    setScreen({
      name: 'paper',
      lesson,
      attemptNumber: existing.length + 1,
    });
  };

  const saveAndShowFeedback = (
    lesson: Lesson,
    attemptNumber: number,
    mode: 'canvas' | 'paper',
    strokeCount: number,
    imageDataUrl: string,
    feedback: LessonFeedback,
    usedAi: boolean,
  ) => {
    const previousAttempt = getAttemptsForLesson(lesson.id)[0] ?? null;

    const currentAttempt: AttemptRecord = {
      id: `${lesson.id}-${Date.now()}`,
      lessonId: lesson.id,
      attemptNumber,
      createdAt: new Date().toISOString(),
      imageDataUrl,
      strokeCount,
      mode,
      feedback,
    };

    const nextProgress = recordAttempt(progress, currentAttempt, usedAi);
    setProgress(nextProgress);
    setScreen({
      name: 'feedback',
      lesson,
      currentAttempt,
      previousAttempt,
    });
  };

  const handleSubmitCanvas = (
    lesson: Lesson,
    attemptNumber: number,
    strokes: DrawnStroke[],
    imageDataUrl: string,
  ) => {
    const feedback = analyzeDrawing(lesson, strokes);
    feedback.source = 'geometry';
    saveAndShowFeedback(
      lesson,
      attemptNumber,
      'canvas',
      strokes.filter((s) => s.tool !== 'eraser').length,
      imageDataUrl,
      feedback,
      false,
    );
  };

  const handleSkillCheckComplete = (unlockedLevels: number[]) => {
    const merged = Array.from(new Set([...progress.unlockedLevels, ...unlockedLevels])).sort(
      (a, b) => a - b,
    );
    const next: UserProgress = {
      ...progress,
      skillCheckCompleted: true,
      unlockedLevels: merged,
    };
    setProgress(next);
    saveProgress(next);
    setScreen({ name: 'home' });
  };

  const handleUpdateSettings = (settings: UserSettings) => {
    const next: UserProgress = { ...progress, settings };
    setProgress(next);
    saveProgress(next);
  };

  const handleDeleteAllData = () => {
    const fresh = clearAllProgress();
    setProgress(fresh);
    setScreen({ name: 'welcome' });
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
        onOpenSettings={() => setScreen({ name: 'settings' })}
        onStartSkillCheck={() => setScreen({ name: 'skillcheck' })}
        onOpenSubjectGuides={() => setScreen({ name: 'guides' })}
      />
    );
  }

  if (screen.name === 'guides') {
    return (
      <SubjectGuides
        customGuides={customGuides}
        onBack={() => setScreen({ name: 'home' })}
        onSelectGuide={(guide) => setScreen({ name: 'guide-studio', guide })}
        onOpenRecorder={() => setScreen({ name: 'guide-recorder' })}
        onOpenGenerator={() => setScreen({ name: 'guide-generator' })}
      />
    );
  }

  if (screen.name === 'guide-generator') {
    return (
      <GuideGenerator
        onBack={() => setScreen({ name: 'guides' })}
        onSaveGuide={(guide) => {
          const updated = saveCustomGuide(guide);
          setCustomGuides(updated);
          setScreen({ name: 'guide-studio', guide });
        }}
      />
    );
  }

  if (screen.name === 'guide-studio') {
    return (
      <GuideStudio
        guide={screen.guide}
        onBack={() => setScreen({ name: 'guides' })}
        onSaveToGallery={(guide, dataUrl, strokeCount) => {
          const attempt: AttemptRecord = {
            id: `${guide.id}-${Date.now()}`,
            lessonId: guide.title,
            attemptNumber: 1,
            createdAt: new Date().toISOString(),
            imageDataUrl: dataUrl,
            strokeCount,
            mode: 'canvas',
            feedback: {
              strength: `Saved "${guide.title}" study to your gallery.`,
              fixes: [],
              passed: true,
              source: 'geometry',
            },
          };
          setProgress((p) => recordAttempt(p, attempt, false));
        }}
      />
    );
  }

  if (screen.name === 'guide-recorder') {
    return (
      <GuideRecorder
        onBack={() => setScreen({ name: 'guides' })}
        onSaveGuide={(guide) => {
          const updated = saveCustomGuide(guide);
          setCustomGuides(updated);
          setScreen({ name: 'guide-studio', guide });
        }}
      />
    );
  }

  if (screen.name === 'skillcheck') {
    return (
      <SkillCheck
        onComplete={handleSkillCheckComplete}
        onSkip={() => {
          const next: UserProgress = { ...progress, skillCheckCompleted: true };
          setProgress(next);
          saveProgress(next);
          setScreen({ name: 'home' });
        }}
      />
    );
  }

  if (screen.name === 'demo') {
    return (
      <LessonDemo
        lesson={screen.lesson}
        onBack={() => setScreen({ name: 'home' })}
        onStartPractice={() => handleStartPractice(screen.lesson)}
        onStartPaperUpload={() => handleStartPaperUpload(screen.lesson)}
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
          handleSubmitCanvas(screen.lesson, screen.attemptNumber, strokes, dataUrl)
        }
      />
    );
  }

  if (screen.name === 'paper') {
    return (
      <PaperUpload
        lesson={screen.lesson}
        aiReviewsToday={progress.aiReviewsToday}
        onBack={() => setScreen({ name: 'demo', lesson: screen.lesson })}
        onSubmitPaper={(dataUrl, feedback, usedAi) =>
          saveAndShowFeedback(
            screen.lesson,
            screen.attemptNumber,
            'paper',
            0,
            dataUrl,
            feedback,
            usedAi,
          )
        }
      />
    );
  }

  if (screen.name === 'feedback') {
    const currentIdx = ALL_LESSONS.findIndex((l) => l.id === screen.lesson.id);
    const nextLesson =
      currentIdx >= 0 && currentIdx < ALL_LESSONS.length - 1
        ? ALL_LESSONS[currentIdx + 1]
        : null;

    return (
      <FeedbackCompare
        lesson={screen.lesson}
        currentAttempt={screen.currentAttempt}
        previousAttempt={screen.previousAttempt}
        hasNextLesson={Boolean(nextLesson)}
        onRedraw={() => {
          const nextAttempt = screen.currentAttempt.attemptNumber + 1;
          if (screen.currentAttempt.mode === 'paper') {
            setScreen({ name: 'paper', lesson: screen.lesson, attemptNumber: nextAttempt });
          } else {
            setScreen({ name: 'canvas', lesson: screen.lesson, attemptNumber: nextAttempt });
          }
        }}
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

  if (screen.name === 'settings') {
    return (
      <ProfileSettings
        progress={progress}
        onBack={() => setScreen({ name: 'home' })}
        onUpdateSettings={handleUpdateSettings}
        onDeleteAllData={handleDeleteAllData}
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
