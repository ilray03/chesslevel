import type { SRSCardState } from '../types/chess';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialSRSCard(id: string): SRSCardState {
  return {
    id,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: 0,
    totalReviews: 0,
  };
}

/**
 * SM-2 spaced repetition algorithm adapted for chess pattern & opening memorization.
 * quality: 1 = Hard/Forgot, 3 = Good (with hint), 4 = Solid, 5 = Instant Genie Recall
 */
export function reviewSRSCard(
  existing: SRSCardState | undefined,
  id: string,
  quality: 1 | 3 | 4 | 5,
  now = Date.now()
): SRSCardState {
  const card = existing ? { ...existing } : createInitialSRSCard(id);

  let { easeFactor, intervalDays, repetitions } = card;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0.25; // Review again in 6 hours
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  return {
    id,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    nextReviewAt: now + intervalDays * DAY_MS,
    lastQuality: quality,
    totalReviews: card.totalReviews + 1,
  };
}

export function isCardDue(card: SRSCardState | undefined, now = Date.now()): boolean {
  if (!card) return true;
  return card.nextReviewAt <= now;
}

export function formatNextReview(card: SRSCardState | undefined, now = Date.now()): string {
  if (!card || card.totalReviews === 0) return 'New — Ready to learn';
  const diff = card.nextReviewAt - now;
  if (diff <= 0) return 'Due now';
  const hours = Math.round(diff / (60 * 60 * 1000));
  if (hours < 24) return `In ${Math.max(1, hours)}h`;
  const days = Math.round(diff / DAY_MS);
  return `In ${days}d`;
}
