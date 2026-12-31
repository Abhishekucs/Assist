import assert from "node:assert/strict";
import { test } from "node:test";

import { getCountdown, saleEndsAt } from "../app/lib/saleOffer";

test("the offer ends at midnight after January 7, 2027 in India", () => {
  assert.equal(new Date(saleEndsAt).toISOString(), "2027-01-07T18:30:00.000Z");
});

test("the countdown splits the remaining time and stops at the end", () => {
  const remaining = ((6 * 24 + 15) * 3_600 + 29 * 60 + 34) * 1000;

  assert.deepEqual(getCountdown(saleEndsAt - remaining, saleEndsAt), {
    days: 6,
    hours: 15,
    minutes: 29,
    seconds: 34,
  });
  assert.deepEqual(getCountdown(saleEndsAt - 1, saleEndsAt), {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 1,
  });
  assert.equal(getCountdown(saleEndsAt, saleEndsAt), null);
  assert.equal(getCountdown(saleEndsAt + 1000, saleEndsAt), null);
});
