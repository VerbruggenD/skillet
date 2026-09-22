import { describe, it, expect } from "vitest";
import { detectStepDuration, formatTimerLabel } from "@/lib/detect-timer";

describe("detectStepDuration", () => {
  it("detects minutes spelled out in full", () => {
    expect(detectStepDuration("Simmer for 5 minutes, uncovered")).toBe(300);
    expect(detectStepDuration("Bake for 45 minutes")).toBe(2700);
  });

  it("detects min/mins abbreviations with and without full stops", () => {
    expect(detectStepDuration("cook for 30 min")).toBe(1800);
    expect(detectStepDuration("cook for 30 mins")).toBe(1800);
    expect(detectStepDuration("cook for 30 min. until golden")).toBe(1800);
    expect(detectStepDuration("cook for 30 mins. until golden")).toBe(1800);
  });

  it("detects hours and hr abbreviations", () => {
    expect(detectStepDuration("Slow-cook for 2 hours")).toBe(7200);
    expect(detectStepDuration("Slow-cook for 2 hr")).toBe(7200);
    expect(detectStepDuration("Slow-cook for 2 hrs")).toBe(7200);
    expect(detectStepDuration("Slow-cook for 2 hr. covered")).toBe(7200);
  });

  it("detects seconds", () => {
    expect(detectStepDuration("blend for 90 seconds")).toBe(90);
    expect(detectStepDuration("blend for 20 secs")).toBe(20);
  });

  it("combines hours and minutes into one duration", () => {
    expect(detectStepDuration("Low and slow for 1 hour 30 minutes")).toBe(5400);
    expect(detectStepDuration("Rest 1 hour 15 minutes")).toBe(4500);
  });

  it("uses the upper bound of a range", () => {
    expect(detectStepDuration("simmer for 20-25 minutes")).toBe(1500);
    expect(detectStepDuration("roast 30 to 40 minutes, flipping once")).toBe(2400);
  });

  it("handles decimals with period or comma", () => {
    expect(detectStepDuration("cook 1.5 hours on low")).toBe(5400);
    expect(detectStepDuration("cook 1,5 hours on low")).toBe(5400);
  });

  it("is case-insensitive", () => {
    expect(detectStepDuration("Bake at 180C for 25 MINUTES")).toBe(1500);
  });

  it("is not confused by oven temperatures or other numbers", () => {
    expect(detectStepDuration("Bake at 350F for 25 minutes")).toBe(1500);
    expect(detectStepDuration("Serves 4 people")).toBe(null);
    expect(detectStepDuration("Preheat to 220C")).toBe(null);
  });

  it("returns null for steps without a time", () => {
    expect(detectStepDuration("Add a pinch of salt and stir")).toBe(null);
    expect(detectStepDuration("")).toBe(null);
    expect(detectStepDuration(null as unknown as string)).toBe(null);
  });

  it("picks the first duration mentioned", () => {
    expect(detectStepDuration("rest 5 minutes, then fry for 10 minutes")).toBe(300);
  });
});

describe("formatTimerLabel", () => {
  it("formats minutes", () => {
    expect(formatTimerLabel(600)).toBe("10m");
    expect(formatTimerLabel(5400)).toBe("1h 30m");
    expect(formatTimerLabel(7200)).toBe("2h");
  });

  it("formats seconds", () => {
    expect(formatTimerLabel(45)).toBe("45s");
    expect(formatTimerLabel(605)).toBe("10m 5s");
  });
});