import { describe, it, expect } from "vitest";
import { ingredientsForStep } from "@/lib/step-ingredients";
import type { Ingredient } from "@/lib/api";

function ingredient(id: number, name: string): Ingredient {
  return { id, name, quantity: null, unit: null, notes: null };
}

describe("ingredientsForStep", () => {
  it("returns ingredients whose name appears in the step", () => {
    const ingredients = [ingredient(1, "Olive oil"), ingredient(2, "Chicken stock")];
    const result = ingredientsForStep("warm the olive oil in a pan", ingredients);
    expect(result.map((i) => i.id)).toEqual([1]);
  });

  it("matches case-insensitively", () => {
    const ingredients = [ingredient(1, "Butter")];
    expect(ingredientsForStep("add butter to the pan", ingredients)).toHaveLength(1);
  });

  it("matches a plural form of a singular ingredient name", () => {
    const ingredients = [ingredient(1, "tomato"), ingredient(2, "egg")];
    const result = ingredientsForStep("stir in the chopped tomatoes and two eggs", ingredients);
    expect(result.map((i) => i.id)).toEqual([1, 2]);
  });

  it("matches whole words only", () => {
    const ingredients = [ingredient(1, "ham")];
    expect(ingredientsForStep("wrap it in a folded omelette", ingredients)).toHaveLength(0);
  });

  it("does not match inside a longer word", () => {
    const ingredients = [ingredient(1, "flour")];
    expect(ingredientsForStep("let it flourish slowly", ingredients)).toHaveLength(0);
  });

  it("matches multi-word names as a phrase", () => {
    const ingredients = [ingredient(1, "olive oil"), ingredient(2, "oil")];
    const result = ingredientsForStep("drizzle olive oil over the salad", ingredients);
    expect(result.map((i) => i.id)).toEqual([1]);
    expect(ingredientsForStep("pour in some oil", ingredients).map((i) => i.id)).toEqual([2]);
  });

  it("handles punctuation around names", () => {
    const ingredients = [ingredient(1, "flour"), ingredient(2, "salt")];
    const result = ingredientsForStep("add the flour, then season with salt:", ingredients);
    expect(result.map((i) => i.id)).toEqual([1, 2]);
  });

  it("escapes regex-significant characters in names", () => {
    const ingredients = [ingredient(1, "chickpeas (canned)")];
    const result = ingredientsForStep("rinse the chickpeas (canned) first", ingredients);
    expect(result.map((i) => i.id)).toEqual([1]);
  });

  it("returns an empty list for empty text or no ingredients", () => {
    const ingredients = [ingredient(1, "salt")];
    expect(ingredientsForStep("", ingredients)).toEqual([]);
    expect(ingredientsForStep("add salt", [])).toEqual([]);
  });
});