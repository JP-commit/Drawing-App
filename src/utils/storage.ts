import type { AttemptRecord, UserProgress, UserSettings } from '../types/lesson';

const STORAGE_KEY = 'draftline_progress_v1';
export const MAX_AI_REVIEWS_PER_DAY = 15;

const DEFAULT_SETTINGS: UserSettings = {
  styleTrack: 'realism',
  dailyGoalMinutes: 20,
};

const DEFAULT_PROGRESS: UserProgress = {
  guestStarted: false,
  skillCheckCompleted: false,
  unlockedLevels: [1],
  completedLessonIds: [],
  streakDays: 0,
  lastPracticeDate: null,
  aiReviewsToday: 0,
  aiReviewsDate: null,
  settings: DEFAULT_SETTINGS,
  attempts: [],
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const today = new Date().toISOString().slice(0, 10);
    const sameAiDay = parsed.aiReviewsDate === today;

    return {
      guestStarted: Boolean(parsed.guestStarted),
      skillCheckCompleted: Boolean(parsed.skillCheckCompleted),
      unlockedLevels:
        Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
          ? parsed.unlockedLevels
          : [1],
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastPracticeDate: parsed.lastPracticeDate ?? null,
      aiReviewsToday: sameAiDay && typeof parsed.aiReviewsToday === 'number' ? parsed.aiReviewsToday : 0,
      aiReviewsDate: sameAiDay ? today : null,
      settings: {
        styleTrack: parsed.settings?.styleTrack ?? 'realism',
        dailyGoalMinutes: parsed.settings?.dailyGoalMinutes ?? 20,
      },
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

export function clearAllProgress(): UserProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_PROGRESS;
}

export function recordAttempt(
  prev: UserProgress,
  attempt: AttemptRecord,
  usedAiReview = false,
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

  const unlockedSet = new Set(prev.unlockedLevels);
  if (attempt.feedback.passed && attempt.lessonId === 'l1-cp') {
    unlockedSet.add(2);
  }
  if (attempt.feedback.passed && attempt.lessonId === 'l2-cp') {
    unlockedSet.add(3);
  }

  const aiReviewsToday =
    (prev.aiReviewsDate === today ? prev.aiReviewsToday : 0) + (usedAiReview ? 1 : 0);

  const attempts = [attempt, ...prev.attempts].slice(0, 40);

  const next: UserProgress = {
    ...prev,
    guestStarted: true,
    unlockedLevels: Array.from(unlockedSet).sort((a, b) => a - b),
    completedLessonIds: Array.from(completedSet),
    streakDays,
    lastPracticeDate: today,
    aiReviewsToday,
    aiReviewsDate: usedAiReview ? today : prev.aiReviewsDate,
    attempts,
  };

  saveProgress(next);
  return next;
}

const CUSTOM_GUIDES_KEY = 'draftline_custom_guides_v1';

export function loadCustomGuides(): import('../types/lesson').SubjectGuide[] {
  try {
    const raw = localStorage.getItem(CUSTOM_GUIDES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomGuide(guide: import('../types/lesson').SubjectGuide): import('../types/lesson').SubjectGuide[] {
  const existing = loadCustomGuides().filter((g) => g.id !== guide.id);
  const next = [guide, ...existing];
  try {
    localStorage.setItem(CUSTOM_GUIDES_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
