export type BrushTool = 'pen' | 'pencil' | 'eraser';

export type StyleTrack = 'realism' | 'anime' | 'digital';

export type RubricCheck =
  | 'guide-accuracy'
  | 'smoothness'
  | 'straightness'
  | 'closure'
  | 'pressure-variation';

export interface GuideStroke {
  /** Normalized to a 400x300 viewBox */
  d: string;
  order: number;
  hint?: string;
}

export interface LessonRubric {
  checks: RubricCheck[];
  /** Thresholds in normalized 400x300 space */
  maxMeanDistance: number;
  maxWobbleDegrees: number;
  strengths: {
    accuracy: string;
    smoothness: string;
    straightness: string;
    closure: string;
    pressure: string;
  };
  fixes: {
    accuracy: string;
    smoothness: string;
    straightness: string;
    closure: string;
    pressure: string;
    incomplete: string;
  };
}

export interface Lesson {
  id: string;
  level: number;
  order: number;
  title: string;
  skillTag: string;
  durationMinutes: number;
  summary: string;
  tips: string[];
  guideStrokes: GuideStroke[];
  rubric: LessonRubric;
  isCheckpoint?: boolean;
}

export interface CurriculumLevel {
  level: number;
  title: string;
  skills: string;
  checkpoint: string;
  estimate: string;
}

export interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
  t: number;
}

export interface DrawnStroke {
  id: string;
  points: StrokePoint[];
  tool: BrushTool;
  size: number;
  color: string;
}

export interface GeometryMetrics {
  meanGuideDistance: number;
  coverageRatio: number;
  wobbleDegrees: number;
  straightnessRatio: number;
  closureGap: number;
  pressureSpread: number;
}

export interface LessonFeedback {
  strength: string;
  fixes: string[];
  passed: boolean;
  source?: 'geometry' | 'gemini' | 'offline-fallback';
  metrics?: GeometryMetrics;
}

export interface AttemptRecord {
  id: string;
  lessonId: string;
  attemptNumber: number;
  createdAt: string;
  imageDataUrl: string;
  strokeCount: number;
  mode: 'canvas' | 'paper';
  feedback: LessonFeedback;
}

export interface UserSettings {
  styleTrack: StyleTrack;
  dailyGoalMinutes: number;
}

export interface UserProgress {
  guestStarted: boolean;
  skillCheckCompleted: boolean;
  unlockedLevels: number[];
  completedLessonIds: string[];
  streakDays: number;
  lastPracticeDate: string | null;
  aiReviewsToday: number;
  aiReviewsDate: string | null;
  settings: UserSettings;
  attempts: AttemptRecord[];
}

export type GuideCategory =
  | 'landscapes'
  | 'cities'
  | 'forests'
  | 'buildings'
  | 'manga'
  | 'characters'
  | 'animals';

export interface GuidePhase {
  stepNumber: number;
  title: string;
  instruction: string;
  strokes: GuideStroke[];
}

export interface SubjectGuide {
  id: string;
  category: GuideCategory;
  title: string;
  difficulty: 'Beginner' | 'Intermediate';
  durationMinutes: number;
  summary: string;
  referenceImageUrl?: string;
  phases: GuidePhase[];
}
