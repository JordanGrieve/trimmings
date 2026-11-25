/** Format integer minor units (as a string, to survive JSON) in a currency. */
export function formatMinor(minor: string, currency: string, locale = "en-GB"): string {
  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency });
  const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
  return fmt.format(Number(minor) / 10 ** digits);
}

/** Decimal string in shop currency → integer minor units (e.g. "22.50" GBP → 2250). */
export function toMinor(amount: string, currency: string): bigint {
  const digits =
    new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  const [whole, frac = ""] = amount.split(".");
  const fracPadded = (frac + "0".repeat(digits)).slice(0, digits);
  const sign = whole.startsWith("-") ? -1n : 1n;
  return sign * (BigInt(whole.replace("-", "")) * 10n ** BigInt(digits) + BigInt(fracPadded || "0"));
}
