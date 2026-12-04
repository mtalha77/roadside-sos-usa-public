import { describe, expect, it } from "vitest";
import { computeEconomics, jobsPer100Of, simpleEconomics } from "../src/economics";

const model = {
  monthlyBudget: 4000,
  costPerClick: 4,
  clickToRequest: 0.25,
  acceptance: 0.7,
  serviceMix: { tow: 0.4, jump_start: 0.3, lockout: 0.3 },
  feeByService: { tow: 42.5, jump_start: 22.5, lockout: 27.5 },
  paymentFeeShare: 0.03,
  subscriptionsNet: 1200,
  fixedCosts: 2500,
};

describe("economics simple view (RSOS-119)", () => {
  it("matches the full model for the same inputs", () => {
    const full = computeEconomics(model);
    const simple = simpleEconomics(model, {
      budget: 4000,
      costPerClick: 4,
      jobsPer100: jobsPer100Of(model),
    });
    expect(jobsPer100Of(model)).toBeCloseTo(17.5, 6);
    expect(simple.jobs).toBeCloseTo(full.accepted, 6);
    expect(simple.monthlyProfit).toBeCloseTo(full.profit, 6);
    expect(simple.adCostPerJob).toBeCloseTo(full.adCostPerAccepted!, 6);
    expect(simple.earnPerJob).toBeCloseTo(full.weightedFee, 6);
    expect(simple.breakEvenJobs).toBeCloseTo(full.breakEvenAccepted!, 6);
  });
  it("17 jobs per 100 clicks at 4,000 USD and 4 USD a click is 170 jobs", () => {
    const s = simpleEconomics(model, { budget: 4000, costPerClick: 4, jobsPer100: 17 });
    expect(s.jobs).toBeCloseTo(170, 6);
    expect(s.adCostPerJob).toBeCloseTo(4000 / 170, 6);
    expect(s.profitPerJob).toBeCloseTo(s.earnPerJob * 0.97 - 4000 / 170, 6);
  });
  it("profit per job turns negative when clicks are too expensive", () => {
    const s = simpleEconomics(model, { budget: 4000, costPerClick: 20, jobsPer100: 10 });
    expect(s.profitPerJob!).toBeLessThan(0);
  });
});
