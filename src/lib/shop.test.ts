import { describe, expect, it } from "vitest";
import { forSale, formatPrice } from "./shop";

describe("forSale", () => {
  it("keeps only projects with a shop entry, newest first", () => {
    const projects = [
      { id: "free", date: "2026-12-01T00:00:00.000Z" },
      { id: "old", date: "2025-01-01T00:00:00.000Z", shop: { price: 10 } },
      { id: "new", date: "2026-11-01T00:00:00.000Z", shop: { price: 19 } },
    ];
    expect(forSale(projects).map((p) => p.id)).toEqual(["new", "old"]);
  });
});

describe("formatPrice", () => {
  it("drops the cents of a whole price", () => {
    expect(formatPrice(15)).toBe("€15");
  });

  it("shows two decimals otherwise", () => {
    expect(formatPrice(9.5)).toBe("€9.50");
    expect(formatPrice(12.99)).toBe("€12.99");
  });
});
