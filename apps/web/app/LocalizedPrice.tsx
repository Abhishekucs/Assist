"use client";

import { formatPriceQuote, regularPrice } from "./lib/pricing";
import { usePriceQuote } from "./PriceQuoteProvider";

export default function LocalizedPrice() {
  const { quote, isLoading, discount } = usePriceQuote();

  const displayPrice = quote ? formatPriceQuote(quote) : isLoading ? "Loading…" : "See checkout";
  const displayRegularPrice = formatPriceQuote(regularPrice);
  const accessiblePrice = quote
    ? discount === null
      ? displayPrice
      : `${displayPrice}, regular price ${displayRegularPrice}`
    : isLoading
      ? "Loading price"
      : "Price shown at checkout";

  return (
    <div
      className={`pricing-price${quote ? "" : " is-placeholder"}`}
      aria-label={accessiblePrice}
      aria-live="polite"
    >
      <strong>{displayPrice}</strong>
      {discount !== null && <s>{displayRegularPrice}</s>}
    </div>
  );
}
