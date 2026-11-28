/**
 * Decimal-safe money helpers.
 *
 * All application arithmetic uses integer minor units (cents). Values only
 * become floating point at the Supabase boundary and when formatting for
 * display. Never add or subtract `number` amounts directly.
 */

/** DECIMAL(15,2) holds at most 999999999999999.99 — expressed in cents. */
export const MAX_MONEY_CENTS = 999_999_999_999_999;

const MONEY_PATTERN = /^([+-]?)(\d+)(?:\.(\d{1,2}))?$/;

function isSafeCents(cents: number): boolean {
  return Number.isSafeInteger(cents) && Math.abs(cents) <= MAX_MONEY_CENTS;
}

/**
 * Parse user input into cents. Accepts at most two decimal places so a typo
 * cannot be silently rounded into a different amount.
 */
export function parseMoneyToCents(input: string | number | null | undefined): number | null {
  if (typeof input === "number") {
    if (!Number.isFinite(input)) return null;
    const cents = Math.round(input * 100);
    return isSafeCents(cents) ? cents : null;
  }

  if (typeof input !== "string") return null;

  const trimmed = input.trim();
  const match = MONEY_PATTERN.exec(trimmed);
  if (!match) return null;

  const [, sign, major, fraction = ""] = match;
  const cents = Number(major) * 100 + Number(fraction.padEnd(2, "0"));

  if (!isSafeCents(cents)) return null;
  return sign === "-" ? -cents : cents;
}

/** Convert a DECIMAL value received from Supabase into exact cents. */
export function fromDbAmount(value: number | string | null | undefined): number {
  const cents = parseMoneyToCents(value);
  return cents ?? 0;
}

/** Convert cents into the decimal string expected by Postgres DECIMAL columns. */
export function toDecimalString(cents: number): string {
  if (!isSafeCents(cents)) throw new Error("Amount outside supported money range");

  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const major = Math.floor(absolute / 100);
  const minor = String(absolute % 100).padStart(2, "0");
  return `${sign}${major}.${minor}`;
}

/** Sum integer cents without introducing floating point error. */
export function sumCents(values: readonly number[]): number {
  const total = values.reduce((sum, value) => {
    if (!Number.isSafeInteger(value)) {
      throw new Error("Money amounts must be integer cents");
    }
    return sum + value;
  }, 0);

  if (!isSafeCents(total)) throw new Error("Money total outside supported range");
  return total;
}

/** Amount still needed to reach a target; never negative. */
export function remainingCents(currentCents: number, targetCents: number): number {
  return Math.max(0, targetCents - currentCents);
}

/** Progress for display, always clamped to 0–100. Overfunding stays in the balance. */
export function progressPercent(currentCents: number, targetCents: number): number {
  if (targetCents <= 0) return 0;
  return Math.min(100, Math.max(0, (currentCents / targetCents) * 100));
}

/** Clamp any percentage before it reaches a progress component. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/** Format cents using the browser's locale and the supplied ISO currency code. */
export function formatCents(cents: number, currencyCode = "USD", locale?: string): string {
  if (!isSafeCents(cents)) return "—";

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(cents / 100);
  } catch {
    return `${toDecimalString(cents)} ${currencyCode}`;
  }
}
