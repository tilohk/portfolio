import { describe, expect, it } from "vitest";
import { formatPrice } from "./shop";

describe("formatPrice", () => {
  it("drops the cents of a whole price", () => {
    expect(formatPrice(15)).toBe("€15");
  });

  it("shows two decimals otherwise", () => {
    expect(formatPrice(9.5)).toBe("€9.50");
    expect(formatPrice(12.99)).toBe("€12.99");
  });
});
