import { describe, expect, it } from "vitest";
import { dimensions, fallbackSizePrice, isSquare, keyFromDimensions, sizeLabel } from "./sizes";

describe("dimensions", () => {
  it("is portrait by default and flips for landscape", () => {
    expect(dimensions("5x7", "portrait")).toEqual({ w: 5, h: 7 });
    expect(dimensions("5x7", "landscape")).toEqual({ w: 7, h: 5 });
    expect(dimensions("5x10", "landscape")).toEqual({ w: 10, h: 5 });
  });
  it("keeps the square size square", () => {
    expect(isSquare("10x10")).toBe(true);
    expect(dimensions("10x10", "landscape")).toEqual({ w: 10, h: 10 });
    expect(isSquare("5x8")).toBe(false);
  });
});

describe("sizeLabel", () => {
  it("formats inches and centimetres", () => {
    expect(sizeLabel(5, 7)).toBe("5 × 7 in");
    expect(sizeLabel(5, 7, "cm")).toBe("12.7 × 17.8 cm");
    expect(sizeLabel(10, 10, "cm")).toBe("25.4 × 25.4 cm");
  });
});

describe("keyFromDimensions", () => {
  it("finds the preset in either orientation", () => {
    expect(keyFromDimensions(7, 5)).toBe("5x7");
    expect(keyFromDimensions(5, 8)).toBe("5x8");
    expect(keyFromDimensions(10, 10)).toBe("10x10");
  });
  it("rejects sizes we do not sell", () => {
    expect(keyFromDimensions(6, 6)).toBeNull();
  });
});

describe("fallbackSizePrice", () => {
  it("returns the base price for 5x7 and scales by area otherwise", () => {
    expect(fallbackSizePrice(60, "5x7")).toBe(60);
    expect(fallbackSizePrice(60, "10x10")).toBe(170);
    expect(fallbackSizePrice(40, "5x8")).toBe(45);
  });
  it("never drops below 5 rupees", () => {
    expect(fallbackSizePrice(1, "5x8")).toBeGreaterThanOrEqual(5);
  });
});
