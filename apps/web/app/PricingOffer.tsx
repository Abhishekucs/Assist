"use client";

import { useEffect, useState } from "react";

import {
  discountPercent,
  formatPriceQuote,
  parsePriceQuote,
  regularPrice,
  type PriceQuote,
} from "./lib/pricing";

export default function PricingOffer() {
  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    void fetch("/api/pricing", {
      credentials: "same-origin",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }

        return parsePriceQuote(await response.json());
      })
      .then((localizedQuote) => {
        if (localizedQuote) {
          setQuote(localizedQuote);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const displayPrice = quote ? formatPriceQuote(quote) : isLoading ? "Loading…" : "See checkout";
  // Null when the quote can't be compared with the USD regular price.
  const discount = quote ? discountPercent(quote, regularPrice) : null;
  const displayRegularPrice = formatPriceQuote(regularPrice);
  const accessiblePrice = quote
    ? discount === null
      ? displayPrice
      : `${displayPrice}, regular price ${displayRegularPrice}`
    : isLoading
      ? "Loading price"
      : "Price shown at checkout";

  return (
    <>
      <p className="pricing-sale-banner">
        <span>New Year Sale</span>
        {discount !== null && <strong>{discount}% off</strong>}
      </p>
      <h3>Assist License</h3>
      <div
        className={`pricing-price${quote ? "" : " is-placeholder"}`}
        aria-label={accessiblePrice}
        aria-live="polite"
      >
        <strong>{displayPrice}</strong>
        {discount !== null && <s>{displayRegularPrice}</s>}
      </div>
    </>
  );
}
