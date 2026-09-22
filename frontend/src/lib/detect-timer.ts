interface TimePart {
  value: number;
  unitSeconds: number;
  from: number;
  to: number;
}

const TIME_RE = /(\d+(?:[.,]\d+)?)\s*(hours?|hrs?\.?|minutes?|mins?\.?|seconds?|secs?\.?)/gi;
const COMBINE_GAP = 6;

function parseNumber(raw: string): number {
  return Number(raw.replace(",", "."));
}

function unitSeconds(unit: string): number {
  if (/^hour|^hr/i.test(unit)) return 3600;
  if (/^min/i.test(unit)) return 60;
  return 1;
}

export function detectStepDuration(instruction: string): number | null {
  if (!instruction) return null;

  const parts: TimePart[] = [];
  for (const match of instruction.matchAll(TIME_RE)) {
    parts.push({
      value: parseNumber(match[1]),
      unitSeconds: unitSeconds(match[2]),
      from: match.index,
      to: match.index + match[0].length,
    });
  }
  if (parts.length === 0) return null;

  const first = parts[0];
  const second = parts[1];
  // Treat "1 hour 30 minutes" as a single combined duration.
  if (
    first.unitSeconds === 3600 &&
    second &&
    second.unitSeconds === 60 &&
    second.from - first.to <= COMBINE_GAP
  ) {
    return Math.round(first.value * 3600 + second.value * 60);
  }

  return Math.round(first.value * first.unitSeconds);
}

export function formatTimerLabel(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    if (seconds === 0) return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
    return minutes === 0 ? `${hours}h ${seconds}s` : `${hours}h ${minutes}m`;
  }
  if (minutes > 0) return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}