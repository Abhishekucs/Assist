export type PriceQuote = {
  amount: number;
  currency: string;
  country: string;
};

export const basePriceCountry = "US";

// The non-sale price that the New Year offer is compared against.
export const regularPrice: PriceQuote = {
  amount: 1_500,
  currency: "USD",
  country: basePriceCountry,
};

export function normalizeCountryCode(value: string | null) {
  const country = value?.trim().toUpperCase();

  if (!country || country === "XX" || !/^[A-Z]{2}$/.test(country)) {
    return null;
  }

  return country;
}

export function parsePriceQuote(value: unknown): PriceQuote | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Partial<PriceQuote>;
  const country = normalizeCountryCode(
    typeof candidate.country === "string" ? candidate.country : null,
  );
  const currency =
    typeof candidate.currency === "string"
      ? candidate.currency.trim().toUpperCase()
      : "";

  if (
    !Number.isSafeInteger(candidate.amount) ||
    (candidate.amount ?? -1) < 0 ||
    !/^[A-Z]{3}$/.test(currency) ||
    !country
  ) {
    return null;
  }

  try {
    new Intl.NumberFormat("en", { style: "currency", currency }).format(0);
  } catch {
    return null;
  }

  return {
    amount: candidate.amount as number,
    currency,
    country,
  };
}

export function parseDodoBasePrice(value: unknown): PriceQuote | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const price = value as {
    type?: unknown;
    price?: unknown;
    currency?: unknown;
  };

  if (price.type !== "one_time_price") {
    return null;
  }

  return parsePriceQuote({
    amount: price.price,
    currency: price.currency,
    country: basePriceCountry,
  });
}

export function priceInMajorUnits(quote: PriceQuote) {
  const fractionDigits =
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: quote.currency,
    }).resolvedOptions().maximumFractionDigits ?? 2;

  return quote.amount / 10 ** fractionDigits;
}

// Whole-number discount, rounded down so the saving is never overstated.
// Null when the currencies differ or there is no saving to show.
export function discountPercent(quote: PriceQuote, regular: PriceQuote) {
  if (quote.currency !== regular.currency || quote.amount >= regular.amount) {
    return null;
  }

  const percent = Math.floor(
    ((regular.amount - quote.amount) * 100) / regular.amount,
  );

  return percent > 0 ? percent : null;
}

export function formatPriceQuote(quote: PriceQuote) {
  const amount = priceInMajorUnits(quote);
  const fractionDigits =
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: quote.currency,
    }).resolvedOptions().maximumFractionDigits ?? 2;

  return new Intl.NumberFormat(`en-${quote.country}`, {
    style: "currency",
    currency: quote.currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}
