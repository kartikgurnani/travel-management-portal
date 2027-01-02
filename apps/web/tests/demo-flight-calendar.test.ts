import { describe, expect, it } from "vitest";
import {
  cheapestFareByCarrier,
  cheapestFarePerDay,
  daysInMonth,
  flightRouteFixtures,
  generateSampleMonthFares,
} from "../lib/demo-flight-calendar";

describe("monthly flight calendar fixtures", () => {
  it("calculates month lengths including leap years", () => {
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2027, 1)).toBe(31);
  });

  it("creates a sample fare for each carrier on every date of the month", () => {
    const route = flightRouteFixtures[0];
    const fares = generateSampleMonthFares(route, 2028, 2);

    expect(fares).toHaveLength(29 * route.carriers.length);
    expect(fares.every((fare) => fare.sampleOnly)).toBe(true);
    expect(new Set(fares.map((fare) => fare.date)).size).toBe(29);
  });

  it("returns exact daily and monthly lowest fares in ascending order", () => {
    const fares = generateSampleMonthFares(flightRouteFixtures[0], 2027, 1);
    const daily = cheapestFarePerDay(fares);
    const monthly = cheapestFareByCarrier(fares);
    const onlyOneCarrier = cheapestFarePerDay(fares, "Preview Airways");

    expect(daily.size).toBe(31);
    expect(monthly).toHaveLength(3);
    expect(monthly.map((fare) => fare.amount)).toEqual([...monthly.map((fare) => fare.amount)].sort((a, b) => a - b));
    expect([...onlyOneCarrier.values()].every((fare) => fare.carrier === "Preview Airways")).toBe(true);
  });
});
