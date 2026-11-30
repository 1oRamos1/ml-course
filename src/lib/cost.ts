export interface CostInput {
  requests: number;
  tokensIn: number;
  tokensOut: number;
  /** $ per million input tokens */
  priceIn: number;
  /** $ per million output tokens */
  priceOut: number;
  hebrewMultiplier: number;
  /** Fraction of input tokens read from the prompt cache (billed at 10%). */
  cachePct: number;
  /** Fraction of requests sent through the Batch API (50% off). */
  batchPct: number;
  /** Model calls per request (agents make several). */
  calls: number;
}

export interface CostResult {
  total: number;
  perRequest: number;
  inputCost: number;
  outputCost: number;
  cacheSavings: number;
  batchSavings: number;
}

const CACHE_READ_FACTOR = 0.1;
const BATCH_FACTOR = 0.5;

/** Same rules as the "llm-cost" exercise, so the learner can check their function against the calculator. */
export function monthlyCost(x: CostInput): CostResult {
  const effectiveIn = x.tokensIn * x.hebrewMultiplier;
  const fullInput = (effectiveIn * x.priceIn) / 1e6;
  const inputPerCall = fullInput * (x.cachePct * CACHE_READ_FACTOR + (1 - x.cachePct));
  const outputPerCall = (x.tokensOut * x.priceOut) / 1e6;
  const batchMult = x.batchPct * BATCH_FACTOR + (1 - x.batchPct);
  const perRequestBeforeBatch = (inputPerCall + outputPerCall) * x.calls;
  const total = x.requests * perRequestBeforeBatch * batchMult;
  return {
    total,
    perRequest: x.requests ? total / x.requests : 0,
    inputCost: x.requests * inputPerCall * x.calls * batchMult,
    outputCost: x.requests * outputPerCall * x.calls * batchMult,
    cacheSavings: x.requests * (fullInput - inputPerCall) * x.calls * batchMult,
    batchSavings: x.requests * perRequestBeforeBatch * (1 - batchMult),
  };
}
