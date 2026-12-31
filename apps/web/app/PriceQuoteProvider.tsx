"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  discountPercent,
  parsePriceQuote,
  regularPrice,
  type PriceQuote,
} from "./lib/pricing";

type PriceQuoteState = {
  quote: PriceQuote | null;
  isLoading: boolean;
  // Percent off the regular price: 0 when there is no saving, null while the
  // quote is missing or in a currency that can't be compared.
  discount: number | null;
};

const PriceQuoteContext = createContext<PriceQuoteState | null>(null);

export function usePriceQuote() {
  const state = useContext(PriceQuoteContext);

  if (!state) {
    throw new Error("usePriceQuote must be used inside PriceQuoteProvider.");
  }

  return state;
}

export default function PriceQuoteProvider({ children }: { children: ReactNode }) {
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

  const discount = quote ? discountPercent(quote, regularPrice) : null;

  return (
    <PriceQuoteContext value={{ quote, isLoading, discount }}>
      {children}
    </PriceQuoteContext>
  );
}
