import { describe, expect, it } from "vitest";
import { dimensions, fallbackSizePrice, READY_MADE_SIZE, sizeLabel } from "./sizes";

describe("dimensions", () => {
  it("returns the size as sold, in cm", () => {
    expect(dimensions("10x7")).toEqual({ w: 10, h: 7 });
    expect(dimensions("6x8.5")).toEqual({ w: 6, h: 8.5 });
    expect(dimensions("18x4.5")).toEqual({ w: 18, h: 4.5 });
  });
});

describe("sizeLabel", () => {
  it("formats centimetres and names the film-strip", () => {
    expect(sizeLabel("10x7")).toBe("10 × 7 cm");
    expect(sizeLabel("6x8.5")).toBe("6 × 8.5 cm");
    expect(sizeLabel("film-strip")).toBe("Film-strip magnet");
  });
  it("sells ready-made designs at the default size", () => {
    expect(READY_MADE_SIZE).toBe("10 × 7 cm");
  });
});

describe("fallbackSizePrice", () => {
  it("returns the base price for 10x7 and scales by area otherwise", () => {
    expect(fallbackSizePrice(70, "10x7")).toBe(70);
    expect(fallbackSizePrice(70, "18x4.5")).toBe(80);
    expect(fallbackSizePrice(60, "6x8.5")).toBe(45);
  });
  it("never drops below 5 rupees", () => {
    expect(fallbackSizePrice(1, "6x8.5")).toBeGreaterThanOrEqual(5);
  });
});
