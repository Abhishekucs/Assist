// End of January 7, 2027 in India. The banner counts down to this instant for
// every visitor and is hidden from then on.
export const saleEndsAt = Date.parse("2027-01-08T00:00:00+05:30");

const dismissedKey = "assist-sale-dismissed";

export type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

// Null once the offer has ended.
export function getCountdown(now: number, endsAt: number): Countdown | null {
  const total = Math.ceil((endsAt - now) / 1000);

  if (total <= 0) {
    return null;
  }

  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor(total / 3_600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

// The page is prerendered, so this runs before first paint to keep a closed or
// ended banner from flashing. CSS hides the banner while the attribute is set.
export const saleBannerInitScript = `try{if(Date.now()>=${saleEndsAt}||localStorage.getItem("${dismissedKey}")==="${saleEndsAt}")document.documentElement.dataset.saleBanner="hidden"}catch(e){}`;

export function dismissSaleBanner() {
  document.documentElement.dataset.saleBanner = "hidden";

  try {
    localStorage.setItem(dismissedKey, String(saleEndsAt));
  } catch {
    // Storage is blocked: the banner stays closed until the next page load.
  }
}
