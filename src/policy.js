// Maintenance policy: every threshold, rank and label lives here so a policy
// change is a one-line edit instead of a hunt through the logic.

export const MS_PER_HOUR = 3600000;

// Ages (in whole hours) after which a request is escalated.
export const OVERDUE_AFTER_HOURS = 24;
export const HIGH_PRIORITY_AGE_HOURS = 72;
export const MEDIUM_PRIORITY_AGE_HOURS = 24;

export const IMPACT = Object.freeze({
    HIGH: "high",
    MEDIUM: "medium",
  });

export const PRIORITY = Object.freeze({
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
});

export const PRIORITY_RANK = Object.freeze({
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
});

// Order in which statuses are counted and reported.
export const STATUSES = Object.freeze([
  "open",
  "in-progress",
  "blocked",
  "review",
  "done",
]);

export const STATUS_RANK = Object.freeze({
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
});

export const STATUS_LABELS = Object.freeze({
  open: "Open",
  "in-progress": "In progress",
  blocked: "Blocked",
  review: "Review",
  done: "Done",
});

// Unknown statuses are displayed as "Open".
export const DEFAULT_STATUS_LABEL = STATUS_LABELS.open;

export const REPORT_LABELS = Object.freeze({
  title: "MAINTENANCE REPORT",
  total: "Total",
  overdue: "Overdue",
  separator: "--",
  columnSeparator: " | ",
});


// Named priority predicates: a request is HIGH if it has high impact or has
// waited long enough; otherwise MEDIUM under the matching rule; otherwise LOW.
export function isHighPriority(impact, ageHours) {
    return impact === IMPACT.HIGH || ageHours >= HIGH_PRIORITY_AGE_HOURS;
  }
  
  export function isMediumPriority(impact, ageHours) {
    return impact === IMPACT.MEDIUM || ageHours >= MEDIUM_PRIORITY_AGE_HOURS;
  }