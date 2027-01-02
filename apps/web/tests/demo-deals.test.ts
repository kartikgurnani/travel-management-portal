import { describe, expect, it } from "vitest";
import { demoDeals } from "../lib/demo-deals";

describe("travel deals preview fixtures", () => {
  it("keeps every card explicitly marked as sample-only", () => {
    expect(demoDeals.length).toBeGreaterThan(0);
    expect(demoDeals.every((deal) => deal.sampleOnly)).toBe(true);
  });

  it("uses unique IDs and valid non-negative integer sample amounts", () => {
    const ids = demoDeals.map((deal) => deal.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const deal of demoDeals) {
      expect(Number.isInteger(deal.amount)).toBe(true);
      expect(deal.amount).toBeGreaterThanOrEqual(0);
      expect(deal.currency).toBe("INR");
    }
  });

  it("does not encode discount or scarcity claims in fixture data", () => {
    for (const deal of demoDeals) {
      expect(deal.title).not.toMatch(/\b(save|discount|% off|only [0-9]+ left)\b/i);
      expect(deal.description).not.toMatch(/\b(save|discount|% off|only [0-9]+ left)\b/i);
    }
  });
});
