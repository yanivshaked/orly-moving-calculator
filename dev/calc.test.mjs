// Run with: node --test dev/calc.test.mjs     (the rates here are made up)
import test from "node:test";
import assert from "node:assert/strict";
import { formatHours, formatMoney, pricingProblems, quote, roundToQuarter } from "../js/calc.js";

const levels = [{ level: 1, addPct: 0 }, { level: 2, addPct: 50 }];
const crew = { size: 2, sqftPerHour: 100, pricePerHour: 10 };

test("adds difficulty to each side and distance once", () => {
  const r = quote({ area: 400, loading: 2, unloading: 1, distance: 1 }, crew, levels);
  assert.deepEqual(r, { loadingHours: 6, unloadingHours: 4, hours: 11, price: 110 });
});

test("the price uses the rounded time", () => {
  const r = quote({ area: 100, loading: 1, unloading: 1, distance: 0.1 }, crew, levels);
  assert.equal(r.hours, 2);
  assert.equal(r.price, 20);
});

test("rounds to the nearest quarter hour, halves up", () => {
  assert.equal(roundToQuarter(1.12), 1);
  assert.equal(roundToQuarter(1.125), 1.25);
  assert.equal(roundToQuarter(1.1 + 0.025), 1.25);
});

test("an unknown level is an error, not a price", () => {
  assert.throws(() => quote({ area: 1, loading: 9, unloading: 1, distance: 0 }, crew, levels));
});

test("finds problems in the rates", () => {
  assert.deepEqual(pricingProblems({ levels, crews: [crew] }), []);
  assert.equal(pricingProblems({ levels, crews: [crew, crew] }).length, 1);
  assert.equal(pricingProblems({ levels: [{ level: 1, addPct: NaN }], crews: [{ ...crew, sqftPerHour: 0 }] }).length, 2);
  assert.equal(pricingProblems(null).length, 2);
});

test("formats", () => {
  assert.equal(formatHours(7.75), "7 h 45 min");
  assert.equal(formatHours(2), "2 h");
  assert.equal(formatHours(0.5), "30 min");
  assert.equal(formatMoney(1200), "$1,200");
  assert.equal(formatMoney(1200.5), "$1,200.50");
});
