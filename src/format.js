import { MS_PER_HOUR } from "./policy.js";

// Shared date logic: the single place that parses both timestamps.
// Returns fractional hours between them, or NaN when either date is invalid.
export function elapsedHours(createdAt, nowText) {
  const created = new Date(createdAt);
  const now = new Date(nowText);

  return (now.getTime() - created.getTime()) / MS_PER_HOUR;
}

export function hoursSince(createdAt, nowText) {
  return Math.max(0, Math.floor(elapsedHours(createdAt, nowText)));
}

export function formatAge(hours) {
  return `${hours}h`;
}