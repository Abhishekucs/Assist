"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

import { dismissSaleBanner, getCountdown, saleEndsAt } from "./lib/saleOffer";
import { usePriceQuote } from "./PriceQuoteProvider";

function subscribeToClock(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

const getSecond = () => Math.floor(Date.now() / 1000);
// The visitor's clock is unknown while prerendering.
const getServerSecond = () => null;

export default function SaleBanner() {
  const { discount } = usePriceQuote();
  const second = useSyncExternalStore(subscribeToClock, getSecond, getServerSecond);
  const countdown = second === null ? null : getCountdown(second * 1000, saleEndsAt);

  if (second !== null && !countdown) {
    return null;
  }

  const units = [
    ["d", countdown?.days],
    ["h", countdown?.hours],
    ["m", countdown?.minutes],
    ["s", countdown?.seconds],
  ] as const;

  return (
    <aside className="sale-banner" aria-label="New Year Offer">
      <div className="sale-banner-timer" role="timer">
        <span className="sale-banner-timer-label">Offer ends in</span>
        {units.map(([unit, value]) => (
          <span className="sale-banner-unit" key={unit}>
            <b>{value === undefined ? "--" : String(value).padStart(2, "0")}</b> {unit}
          </span>
        ))}
      </div>
      <p className="sale-banner-text">
        Get {discount !== null && <strong>{discount}% OFF</strong>} Assist with our New Year Offer
      </p>
      <a className="sale-banner-cta" href="#pricing">
        {discount !== null ? `Get ${discount}% off` : "Get the offer"}
      </a>
      <button
        className="sale-banner-close"
        type="button"
        aria-label="Close offer banner"
        title="Close"
        onClick={dismissSaleBanner}
      >
        <Image src="/icons/cancel-01.svg" width={18} height={18} alt="" aria-hidden="true" />
      </button>
    </aside>
  );
}
