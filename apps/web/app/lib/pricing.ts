export type PriceQuote = {
  // What the visitor pays, including any tax added at checkout.
  amount: number;
  // The price before that tax, which is what a sale discount applies to.
  listAmount: number;
  currency: string;
  country: string;
};

export const basePriceCountry = "US";

// The non-sale price that the New Year offer is compared against.
export const regularPrice: PriceQuote = {
  amount: 1_500,
  listAmount: 1_500,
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
    !Number.isSafeInteger(candidate.listAmount) ||
    (candidate.listAmount ?? -1) < 0 ||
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
    listAmount: candidate.listAmount as number,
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
    listAmount: price.price,
    currency: price.currency,
    country: basePriceCountry,
  });
}

type DodoPricingPreview = {
  total_price: number;
  total_tax?: number | null;
  currency: string;
  billing_country: string;
  product_cart: { tax_inclusive: boolean }[];
};

export function parseDodoPreview(preview: DodoPricingPreview): PriceQuote | null {
  // A tax-inclusive price already contains its tax, so none was added on top.
  const isTaxInclusive = preview.product_cart.some((item) => item.tax_inclusive);
  const addedTax = isTaxInclusive ? 0 : (preview.total_tax ?? 0);

  return parsePriceQuote({
    amount: preview.total_price,
    listAmount: preview.total_price - addedTax,
    currency: preview.currency,
    country: preview.billing_country,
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

// Whole-number discount before tax, rounded down so the saving is never
// overstated. Null when the currencies differ, 0 when there is no saving.
export function discountPercent(quote: PriceQuote, regular: PriceQuote) {
  if (quote.currency !== regular.currency) {
    return null;
  }

  const saving = regular.listAmount - quote.listAmount;

  return Math.max(0, Math.floor((saving * 100) / regular.listAmount));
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
