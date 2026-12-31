"use client";

import { useSyncExternalStore } from "react";

import { formatPriceQuote, regularPrice } from "./lib/pricing";
import { isSaleActive, subscribeToSaleEnd } from "./lib/saleOffer";
import { usePriceQuote } from "./PriceQuoteProvider";

export default function LocalizedPrice() {
  const { quote, isLoading, discount } = usePriceQuote();
  const saleActive = useSyncExternalStore(subscribeToSaleEnd, isSaleActive, () => true);

  const displayPrice = quote ? formatPriceQuote(quote) : isLoading ? "Loading…" : "See checkout";
  // Formatted for the visitor's country so both prices show the same currency.
  const displayRegularPrice =
    quote && discount && saleActive
      ? formatPriceQuote({ ...regularPrice, country: quote.country })
      : null;
  const accessiblePrice = quote
    ? displayRegularPrice
      ? `${displayPrice}, regular price ${displayRegularPrice}`
      : displayPrice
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
      {displayRegularPrice && <s>{displayRegularPrice}</s>}
    </div>
  );
}
