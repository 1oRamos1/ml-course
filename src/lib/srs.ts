/**
 * Spaced repetition scheduler (SM-2 family, the algorithm behind Anki).
 * Each review stretches the interval; a lapse resets it. Spacing reviews out
 * just before you would forget is what moves knowledge into long-term memory.
 */

export type Grade = "again" | "hard" | "good" | "easy";

export interface CardState {
  /** Ease factor, starts at 2.5, never below 1.3. */
  ease: number;
  /** Current interval in days. */
  interval: number;
  /** Successful reviews in a row. */
  reps: number;
  lapses: number;
  /** Due date as epoch ms. */
  due: number;
  last?: number;
}

const DAY = 24 * 60 * 60 * 1000;
const MIN_EASE = 1.3;

export function newCard(now: number): CardState {
  return { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now };
}

export function review(state: CardState, grade: Grade, now: number): CardState {
  let { ease, interval, reps, lapses } = state;

  if (grade === "again") {
    // Forgotten: see it again in 10 minutes, restart the ladder.
    return { ease: Math.max(MIN_EASE, ease - 0.2), interval: 0, reps: 0, lapses: lapses + 1, due: now + 10 * 60 * 1000, last: now };
  }

  if (reps === 0) interval = grade === "easy" ? 4 : grade === "good" ? 1 : 0.5;
  else if (reps === 1) interval = grade === "easy" ? 6 : grade === "good" ? 3 : 1.5;
  else {
    const mult = grade === "hard" ? 1.2 : grade === "good" ? ease : ease * 1.3;
    interval = Math.max(interval + 1, interval * mult);
  }

  if (grade === "hard") ease = Math.max(MIN_EASE, ease - 0.15);
  if (grade === "easy") ease = ease + 0.15;

  return { ease, interval, reps: reps + 1, lapses, due: now + interval * DAY, last: now };
}

export function isDue(state: CardState | undefined, now: number): boolean {
  return !state || state.due <= now;
}

/** A card counts as "learned" once it survived reviews out to an interval of a few days. */
export function isLearned(state: CardState | undefined): boolean {
  return !!state && state.reps >= 2 && state.interval >= 3;
}

export function formatInterval(days: number): string {
  if (days <= 0) return "10 דק׳";
  if (days < 1) return `${Math.round(days * 24)} שע׳`;
  if (days < 30) return `${Math.round(days)} ימים`;
  return `${Math.round(days / 30)} חודשים`;
}

/** Preview of the next interval for each grade, shown on the buttons. */
export function previewIntervals(state: CardState, now: number): Record<Grade, string> {
  const g: Grade[] = ["again", "hard", "good", "easy"];
  return Object.fromEntries(g.map((x) => [x, formatInterval(review(state, x, now).interval)])) as Record<Grade, string>;
}
