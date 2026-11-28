import { describe, expect, it } from "vitest";
import {
  MAX_MONEY_CENTS,
  clampPercent,
  formatCents,
  fromDbAmount,
  parseMoneyToCents,
  progressPercent,
  remainingCents,
  sumCents,
  toDecimalString,
} from "@/lib/money";

describe("parseMoneyToCents", () => {
  it("converts decimal strings exactly", () => {
    expect(parseMoneyToCents("0.10")).toBe(10);
    expect(parseMoneyToCents("1.05")).toBe(105);
    expect(parseMoneyToCents(" 1234 ")).toBe(123400);
  });

  it("rejects more than two decimal places instead of rounding silently", () => {
    expect(parseMoneyToCents("1.005")).toBeNull();
    expect(parseMoneyToCents("0.001")).toBeNull();
  });

  it("rejects invalid and out-of-range values", () => {
    expect(parseMoneyToCents("")).toBeNull();
    expect(parseMoneyToCents("12abc")).toBeNull();
    expect(parseMoneyToCents("NaN")).toBeNull();
    expect(parseMoneyToCents("1000000000000000")).toBeNull();
    expect(parseMoneyToCents(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it("supports signed values for reversals", () => {
    expect(parseMoneyToCents("-2.50")).toBe(-250);
    expect(parseMoneyToCents("+2.5")).toBe(250);
  });
});

describe("cents arithmetic", () => {
  it("does not lose pennies when summing", () => {
    expect(sumCents([10, 20, 70])).toBe(100);
    expect(sumCents([199, 199, 199])).toBe(597);
  });

  it("round-trips decimal strings for the database", () => {
    expect(toDecimalString(123456)).toBe("1234.56");
    expect(toDecimalString(5)).toBe("0.05");
    expect(toDecimalString(-250)).toBe("-2.50");
    expect(fromDbAmount(1234.56)).toBe(123456);
    expect(fromDbAmount("1234.56")).toBe(123456);
    expect(fromDbAmount(null)).toBe(0);
  });

  it("respects the DECIMAL(15,2) ceiling", () => {
    expect(parseMoneyToCents("9999999999999.99")).toBe(MAX_MONEY_CENTS);
    expect(() => toDecimalString(MAX_MONEY_CENTS + 1)).toThrow();
  });
});

describe("progress", () => {
  it("clamps overfunded goals at 100% without changing the stored balance", () => {
    expect(progressPercent(12_000, 10_000)).toBe(100);
    expect(remainingCents(12_000, 10_000)).toBe(0);
  });

  it("handles empty and negative targets safely", () => {
    expect(progressPercent(100, 0)).toBe(0);
    expect(progressPercent(-100, 1000)).toBe(0);
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(Number.NaN)).toBe(0);
  });
});

describe("formatCents", () => {
  it("formats with the requested currency and locale", () => {
    expect(formatCents(123456, "USD", "en-US")).toBe("$1,234.56");
    expect(formatCents(123456, "ZAR", "en-ZA").replace(/\u00a0/g, " ")).toContain("1 234,56");
  });

  it("does not throw for an unsupported currency code", () => {
    expect(formatCents(100, "NOT_A_CURRENCY", "en-US")).toBe("1.00 NOT_A_CURRENCY");
  });
});
