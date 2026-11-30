import { describe, expect, it } from "vitest";
import { isDue, isLearned, newCard, review } from "./srs";

const NOW = Date.UTC(2026, 0, 1);
const DAY = 86_400_000;

describe("srs", () => {
  it("new cards are due immediately", () => {
    expect(isDue(newCard(NOW), NOW)).toBe(true);
    expect(isDue(undefined, NOW)).toBe(true);
  });

  it("intervals grow with successful reviews", () => {
    let s = newCard(NOW);
    const intervals: number[] = [];
    for (let i = 0; i < 4; i++) {
      s = review(s, "good", NOW + i);
      intervals.push(s.interval);
    }
    expect(intervals[0]).toBe(1);
    expect(intervals[1]).toBe(3);
    expect(intervals[2]).toBeGreaterThan(intervals[1]);
    expect(intervals[3]).toBeGreaterThan(intervals[2]);
    expect(isLearned(s)).toBe(true);
  });

  it("a lapse resets the card and lowers ease", () => {
    let s = review(review(newCard(NOW), "good", NOW), "good", NOW);
    s = review(s, "again", NOW);
    expect(s.reps).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.ease).toBeLessThan(2.5);
    expect(s.due - NOW).toBeLessThan(DAY);
  });

  it("ease never drops below 1.3", () => {
    let s = newCard(NOW);
    for (let i = 0; i < 20; i++) s = review(s, "again", NOW);
    expect(s.ease).toBeGreaterThanOrEqual(1.3);
  });
});
