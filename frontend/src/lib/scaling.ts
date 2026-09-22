export type QuantifiedIngredient = {
  quantity: number | null;
  unit: string | null;
  name: string;
  notes: string | null;
};

export function roundQuantity(value: number): number {
  if (Number.isInteger(value)) return value;
  for (const denominator of [2, 3]) {
    for (let n = 1; n < denominator; n += 1) {
      const candidate = Math.round(value * denominator) / denominator;
      if (Math.abs(value - candidate) < 0.001) {
        return Math.round(candidate * 1000) / 1000;
      }
    }
  }
  return Number(value.toFixed(2));
}

export function scaleQuantity(quantity: number | null, factor: number): number | null {
  return quantity == null ? null : roundQuantity(quantity * factor);
}

export function scaledIngredients<T extends QuantifiedIngredient>(
  ingredients: ReadonlyArray<T>,
  servings: number,
  baseServings = 1,
): Array<T> {
  if (servings <= 0) {
    return ingredients.map((ingredient) => ({ ...ingredient }));
  }
  const safeBase = baseServings > 0 ? baseServings : 1;
  const factor = servings / safeBase;
  return ingredients.map((ingredient) => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, factor),
  }));
}

export function quantityLabel(ingredient: QuantifiedIngredient): string {
  const parts = [ingredient.quantity, ingredient.unit].filter(
    (value): value is string | number => value != null && value !== "",
  );
  return parts.join(" ") || "—";
}
