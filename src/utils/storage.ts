import type { UserProgress } from '../types/chess';

const STORAGE_KEY = 'chesslevel_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  startingTier: 'beginner',
  selectedTier: 'beginner',
  placementCompleted: false,
  xp: 0,
  streakDays: 1,
  comboBest: 0,
  soundEnabled: true,
  completedLessonIds: [],
  completedSecretIds: [],
  srsCards: {},
  gamesWon: 0,
  gamesPlayed: 0,
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      completedSecretIds: Array.isArray(parsed.completedSecretIds) ? parsed.completedSecretIds : [],
      srsCards: parsed.srsCards && typeof parsed.srsCards === 'object' ? parsed.srsCards : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
