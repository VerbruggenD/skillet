import type { Ingredient } from "@/lib/api";

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wholeWordRegex(candidate: string): RegExp {
  return new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRegExp(candidate)}(?![\\p{L}\\p{N}])`,
    "iu",
  );
}

function containsWholeWord(text: string, needle: string): boolean {
  const trimmed = needle.trim();
  return trimmed ? wholeWordRegex(trimmed).test(text) : false;
}

function nameCandidates(name: string): string[] {
  const trimmed = name.trim();
  if (!trimmed) return [];
  const candidates = [trimmed];
  if (/(s|x|z|ch|sh)$/i.test(trimmed)) candidates.push(`${trimmed}es`);
  else if (/([^aeiou])y$/i.test(trimmed)) candidates.push(`${trimmed.slice(0, -1)}ies`);
  else candidates.push(`${trimmed}s`);
  if (/o$/i.test(trimmed)) candidates.push(`${trimmed}es`);
  return [...new Set(candidates)];
}

export function ingredientsForStep(
  stepText: string,
  ingredients: readonly Ingredient[],
): Ingredient[] {
  if (!stepText || ingredients.length === 0) return [];

  const matched = ingredients.filter((ingredient) =>
    nameCandidates(ingredient.name).some((candidate) => wholeWordRegex(candidate).test(stepText)),
  );

  // Prefer the most specific match: when a matched ingredient's name appears
  // inside a longer matched name (e.g. "olive oil" also matches "oil"), keep only
  // the longer one to avoid showing duplicates.
  return matched
    .slice()
    .sort((a, b) => b.name.length - a.name.length)
    .filter(
      (ingredient, index, arr) =>
        !arr.slice(0, index).some((other) => containsWholeWord(other.name, ingredient.name)),
    );
}