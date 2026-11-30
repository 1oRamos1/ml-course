/** Small, well-mixed PRNG (mulberry32); returns floats in [0, 1). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic Fisher-Yates shuffle, so render stays pure; vary the seed to get a new order. */
export function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const a = [...arr];
  const rand = mulberry32(Math.floor(seed));
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Stable hash of a string (FNV-1a), used to give each question its own fixed option order. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Display order for a question's options: shuffled, but always the same for the same question.
 * Content is authored with the answer in any position; this keeps learners from learning the position.
 * Callers render options in this order and keep working with the original indices.
 */
export function optionOrder(key: string, count: number): number[] {
  return seededShuffle(
    Array.from({ length: count }, (_, i) => i),
    hash(key),
  );
}
