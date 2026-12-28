import { describe, expect, it } from "vitest";
import { DEFAULT_DAILY_LIMIT, DEFAULT_PRICES, parseDailyLimit, parsePrices } from "./rules";

describe("parsePrices", () => {
  it("reads both prices from settings rows", () => {
    const rows = [
      { key: "daily_limit", value: 5 },
      { key: "price_basic", value: 40 },
      { key: "price_custom", value: 50 },
    ];
    expect(parsePrices(rows)).toMatchObject({ basic: 40, custom: 50 });
  });

  it("keeps the default for a missing row", () => {
    expect(parsePrices([{ key: "price_basic", value: 45 }])).toMatchObject({ basic: 45, custom: DEFAULT_PRICES.custom });
  });

  it.each([[0], [-5], [1.5], [10_000], ["40"], [null], [Number.NaN]])("ignores the invalid value %s", (value) => {
    expect(parsePrices([{ key: "price_basic", value }])).toEqual(DEFAULT_PRICES);
  });

  it("falls back entirely when there are no rows", () => {
    expect(parsePrices(null)).toEqual(DEFAULT_PRICES);
    expect(parsePrices(undefined)).toEqual(DEFAULT_PRICES);
    expect(parsePrices([])).toEqual(DEFAULT_PRICES);
  });

  describe("personalization sizes", () => {
    it("uses the 10x7 cm price as price_custom and scales other sizes by area to the nearest 5", () => {
      const p = parsePrices([{ key: "price_custom", value: 60 }]);
      expect(p.sizes).toEqual({ "10x7": 60, "6x8.5": 45, "18x4.5": 70, "film-strip": 65 });
    });

    it("prefers a size's own settings row over the scaled price", () => {
      const p = parsePrices([
        { key: "price_custom", value: 60 },
        { key: "price_custom_18x4.5", value: 99 },
      ]);
      expect(p.sizes["18x4.5"]).toBe(99);
      expect(p.sizes["6x8.5"]).toBe(45);
    });

    it("ignores an invalid size row", () => {
      const p = parsePrices([
        { key: "price_custom", value: 60 },
        { key: "price_custom_film-strip", value: -4 },
      ]);
      expect(p.sizes["film-strip"]).toBe(65);
    });
  });
});

describe("parseDailyLimit", () => {
  const row = (value: unknown) => [{ key: "daily_limit", value }];

  it("reads the limit from settings", () => {
    expect(parseDailyLimit(row(210))).toBe(210);
    expect(parseDailyLimit(row(1))).toBe(1);
    expect(parseDailyLimit(row(1000))).toBe(1000);
  });

  it("uses the 210 default when the row is missing or empty", () => {
    expect(DEFAULT_DAILY_LIMIT).toBe(210);
    expect(parseDailyLimit([])).toBe(210);
    expect(parseDailyLimit(null)).toBe(210);
    expect(parseDailyLimit(undefined)).toBe(210);
  });

  it.each([[0], [-3], [1001], [2.5], ["210"], [null], [Number.NaN]])("ignores the invalid limit %s", (value) => {
    expect(parseDailyLimit(row(value))).toBe(210);
  });
});
