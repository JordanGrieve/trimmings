/** Format integer minor units (as a string, to survive JSON) in a currency. */
export function formatMinor(
  minor: string,
  currency: string,
  locale = "en-US",
): string {
  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency });
  const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
  return fmt.format(Number(minor) / 10 ** digits);
}

/** Decimal string in shop currency → integer minor units (e.g. "22.50" GBP → 2250). */
export function toMinor(amount: string, currency: string): bigint {
  const digits =
    new Intl.NumberFormat("en", {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2;
  const [whole, frac = ""] = amount.split(".");
  const fracPadded = (frac + "0".repeat(digits)).slice(0, digits);
  const sign = whole.startsWith("-") ? -1n : 1n;
  return (
    sign *
    (BigInt(whole.replace("-", "")) * 10n ** BigInt(digits) +
      BigInt(fracPadded || "0"))
  );
}

/**
 * The merchant's locale for number and date formatting: Shopify's `locale` param on
 * the first embedded load, else the browser's Accept-Language (sent on every
 * request, including client-side navigations), else en-US.
 */
export function requestLocale(request: Request): string {
  const candidates = [
    new URL(request.url).searchParams.get("locale"),
    request.headers
      .get("accept-language")
      ?.split(",")[0]
      ?.split(";")[0]
      ?.trim(),
  ];
  for (const c of candidates) {
    if (!c) continue;
    try {
      const [supported] = Intl.NumberFormat.supportedLocalesOf([c]);
      if (supported) return supported;
    } catch {
      // not a valid BCP 47 tag; try the next one
    }
  }
  return "en-US";
}
