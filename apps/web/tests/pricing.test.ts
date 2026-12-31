import assert from "node:assert/strict";
import { test } from "node:test";

import {
  discountPercent,
  formatPriceQuote,
  normalizeCountryCode,
  parseDodoBasePrice,
  parseDodoPreview,
  parsePriceQuote,
  regularPrice,
} from "../app/lib/pricing";

test("the base price is read from a Dodo one-time product", () => {
  assert.deepEqual(
    parseDodoBasePrice({
      type: "one_time_price",
      price: 1_500,
      currency: "USD",
    }),
    { amount: 1_500, listAmount: 1_500, currency: "USD", country: "US" },
  );
  assert.equal(
    parseDodoBasePrice({
      type: "recurring_price",
      price: 1_500,
      currency: "USD",
    }),
    null,
  );
});

test("Dodo minor-unit prices render in the localized currency", () => {
  assert.equal(
    formatPriceQuote({ amount: 799, listAmount: 799, currency: "USD", country: "US" }),
    "$7.99",
  );
  assert.equal(
    formatPriceQuote({ amount: 49_900, listAmount: 49_900, currency: "INR", country: "IN" }),
    "₹499",
  );
  assert.equal(
    formatPriceQuote({ amount: 1_299, listAmount: 1_299, currency: "EUR", country: "DE" }),
    "€12.99",
  );
});

test("country headers are normalized and unknown locations fall back", () => {
  assert.equal(normalizeCountryCode(" in "), "IN");
  assert.equal(normalizeCountryCode("XX"), null);
  assert.equal(normalizeCountryCode("USA"), null);
  assert.equal(normalizeCountryCode(null), null);
});

test("untrusted pricing responses are validated before display", () => {
  assert.deepEqual(
    parsePriceQuote({ amount: 1_000, listAmount: 1_000, currency: "usd", country: "us" }),
    { amount: 1_000, listAmount: 1_000, currency: "USD", country: "US" },
  );
  assert.equal(
    parsePriceQuote({ amount: -1, listAmount: 1_000, currency: "USD", country: "US" }),
    null,
  );
  assert.equal(
    parsePriceQuote({ amount: 1_000, listAmount: 1_000, currency: "invalid", country: "US" }),
    null,
  );
  assert.equal(
    parsePriceQuote({ amount: 1_000, currency: "USD", country: "US" }),
    null,
  );
});

test("a Dodo preview separates tax added at checkout from the list price", () => {
  const preview = {
    total_price: 943,
    total_tax: 144,
    currency: "USD",
    billing_country: "IN",
    product_cart: [{ tax_inclusive: false }],
  };
  const quote = { amount: 943, listAmount: 799, currency: "USD", country: "IN" };

  assert.deepEqual(parseDodoPreview(preview), quote);
  assert.deepEqual(
    parseDodoPreview({ ...preview, product_cart: [{ tax_inclusive: true }] }),
    { ...quote, listAmount: 943 },
  );
  assert.deepEqual(
    parseDodoPreview({ ...preview, total_price: 799, total_tax: null }),
    { ...quote, amount: 799 },
  );
});

test("the sale discount compares prices before tax", () => {
  const usd = (listAmount: number, amount = listAmount) => ({
    amount,
    listAmount,
    currency: "USD",
    country: "US",
  });

  assert.equal(discountPercent(usd(799), regularPrice), 46);
  assert.equal(discountPercent(usd(799, 943), regularPrice), 46);
  assert.equal(discountPercent(usd(943), regularPrice), 37);
  assert.equal(discountPercent(usd(1_500, 1_770), regularPrice), 0);
  assert.equal(discountPercent(usd(1_600), regularPrice), 0);
  assert.equal(
    discountPercent({ ...usd(943), currency: "INR", country: "IN" }, regularPrice),
    null,
  );
});

test("the regular price can be shown in the visitor's format", () => {
  assert.equal(formatPriceQuote(regularPrice), "$15");
  assert.equal(formatPriceQuote({ ...regularPrice, country: "CA" }), "US$15");
});
