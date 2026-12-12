import type { AttemptRecord, UserProgress } from '../types/lesson';

const STORAGE_KEY = 'draftline_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  guestStarted: false,
  completedLessonIds: [],
  streakDays: 0,
  lastPracticeDate: null,
  attempts: [],
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      guestStarted: Boolean(parsed.guestStarted),
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastPracticeDate: parsed.lastPracticeDate ?? null,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function recordAttempt(
  prev: UserProgress,
  attempt: AttemptRecord,
): UserProgress {
  const today = new Date().toISOString().slice(0, 10);
  let streakDays = prev.streakDays;
  if (prev.lastPracticeDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    streakDays = prev.lastPracticeDate === yesterday ? prev.streakDays + 1 : 1;
  }

  const completedSet = new Set(prev.completedLessonIds);
  if (attempt.feedback.passed) {
    completedSet.add(attempt.lessonId);
  }

  // Keep up to 40 recent attempts to stay well within localStorage quota
  const attempts = [attempt, ...prev.attempts].slice(0, 40);

  const next: UserProgress = {
    ...prev,
    guestStarted: true,
    completedLessonIds: Array.from(completedSet),
    streakDays,
    lastPracticeDate: today,
    attempts,
  };

  saveProgress(next);
  return next;
}
