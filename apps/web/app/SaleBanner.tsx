"use client";

import { usePriceQuote } from "./PriceQuoteProvider";

export default function SaleBanner() {
  const { discount } = usePriceQuote();

  return (
    <a className="sale-banner" href="#pricing">
      <span>New Year Offer</span>
      {discount !== null && <strong>{discount}% off</strong>}
    </a>
  );
}
