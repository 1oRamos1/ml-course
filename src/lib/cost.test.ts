import { describe, expect, it } from "vitest";
import { monthlyCost } from "./cost";

const base = { requests: 1000, tokensIn: 1000, tokensOut: 500, priceIn: 4, priceOut: 20, hebrewMultiplier: 1, cachePct: 0, batchPct: 0, calls: 1 };

// Mirrors the tests of the "llm-cost" Python exercise so the calculator and the exercise agree.
describe("monthlyCost", () => {
  it("simple", () => expect(monthlyCost(base).total).toBeCloseTo(14));
  it("hebrew multiplies input only", () => expect(monthlyCost({ ...base, tokensOut: 0, hebrewMultiplier: 1.5 }).total).toBeCloseTo(6));
  it("cache reads cost 10%", () => expect(monthlyCost({ ...base, tokensOut: 0, cachePct: 0.5 }).total).toBeCloseTo(2.2));
  it("batch halves the cost", () => expect(monthlyCost({ ...base, batchPct: 1 }).total).toBeCloseTo(7));
  it("agent calls multiply", () => expect(monthlyCost({ ...base, requests: 10, calls: 3 }).total).toBeCloseTo(0.42));
  it("parts add up", () => {
    const r = monthlyCost({ ...base, cachePct: 0.3, batchPct: 0.4, calls: 2 });
    expect(r.inputCost + r.outputCost).toBeCloseTo(r.total);
  });
});
