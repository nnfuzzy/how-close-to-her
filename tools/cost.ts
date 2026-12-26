// What one answer cost. OpenRouter can call a company with our own key there. Then the
// company sends the bill, `cost` is only OpenRouter's fee, often 0, and the real price
// stands beside it. Without an own key that second field repeats `cost`, so it must not
// be added twice.

export type Usage = {
  cost?: number;
  is_byok?: boolean;
  cost_details?: { upstream_inference_cost?: number | null };
};

/** In dollars. A bill nobody names counts as endless, so the money limit stops the run. */
export const costOf = (usage?: Usage): number =>
  (usage?.cost ?? 0) +
  (usage?.is_byok
    ? usage.cost_details?.upstream_inference_cost ?? Infinity
    : 0);

/** The same from a ledger. JSON has no word for endless and writes null. */
export const costKept = (cost?: number | null): number =>
  cost === null ? Infinity : cost ?? 0;
