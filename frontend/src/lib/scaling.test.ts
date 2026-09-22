import { describe, it, expect } from "vitest";
import { roundQuantity, scaleQuantity, scaledIngredients, quantityLabel } from "@/lib/scaling";
import type { Ingredient } from "@/lib/api";

function ingredient(overrides: Partial<Ingredient> = {}): Ingredient {
  return {
    id: 1,
    name: "Flour",
    quantity: 200,
    unit: "g",
    notes: null,
    ...overrides,
  };
}

describe("roundQuantity", () => {
  it("keeps integers unchanged", () => {
    expect(roundQuantity(3)).toBe(3);
  });

  it("rounds tidy halves and thirds", () => {
    expect(roundQuantity(0.5)).toBe(0.5);
    expect(roundQuantity(1 / 3)).toBe(0.333);
    expect(roundQuantity(2 - 1 / 3)).toBe(1.667);
  });

  it("rounds messy values to two decimals", () => {
    expect(roundQuantity(1.23456)).toBe(1.23);
  });
});

describe("scaleQuantity", () => {
  it("returns null for unquantified ingredients", () => {
    expect(scaleQuantity(null, 2)).toBeNull();
  });

  it("multiplies by the factor", () => {
    expect(scaleQuantity(200, 2)).toBe(400);
    expect(scaleQuantity(1, 1.5)).toBe(1.5);
  });
});

describe("scaledIngredients", () => {
  it("scales quantity but preserves name, unit and notes", () => {
    const result = scaledIngredients(
      [ingredient({ quantity: 2, unit: "tbsp", name: "Olive oil", notes: "extra virgin" })],
      6,
      3,
    );
    expect(result[0]).toEqual({
      quantity: 4,
      unit: "tbsp",
      name: "Olive oil",
      notes: "extra virgin",
      id: 1,
    });
  });

  it("shows quantities as written when servings equal the base", () => {
    const input = [ingredient({ quantity: 250, unit: "g" }), ingredient({ quantity: 2, unit: "cups" })];
    const result = scaledIngredients(input, 4, 4);
    expect(result[0].quantity).toBe(250);
    expect(result[1].quantity).toBe(2);
  });

  it("halves quantities for half the base servings", () => {
    const result = scaledIngredients([ingredient({ quantity: 2, unit: "cups" })], 2, 4);
    expect(result[0].quantity).toBe(1);
  });

  it("scales up relative to the base servings", () => {
    const result = scaledIngredients([ingredient({ quantity: 2, unit: "cups" })], 8, 4);
    expect(result[0].quantity).toBe(4);
  });

  it("leaves unquantified ingredients untouched", () => {
    const result = scaledIngredients([ingredient({ quantity: null, unit: null })], 8, 4);
    expect(result[0].quantity).toBeNull();
    expect(result[0].unit).toBeNull();
  });

  it("returns copies without mutating input for non-positive servings", () => {
    const input = [ingredient()];
    const result = scaledIngredients(input, 0, 4);
    expect(result[0]).toEqual(input[0]);
    expect(result[0]).not.toBe(input[0]);
  });

  it("falls back to a 1:1 factor when base servings are missing", () => {
    const result = scaledIngredients([ingredient({ quantity: 3, unit: "cups" })], 2, 0);
    expect(result[0].quantity).toBe(6);
  });
});

describe("quantityLabel", () => {
  it("joins quantity and unit", () => {
    expect(quantityLabel(ingredient({ quantity: 2, unit: "cups" }))).toBe("2 cups");
  });

  it("handles quantity without unit", () => {
    expect(quantityLabel(ingredient({ quantity: 3, unit: null }))).toBe("3");
  });

  it("shows a dash when nothing is set", () => {
    expect(quantityLabel(ingredient({ quantity: null, unit: null }))).toBe("—");
  });
});
