import { formatAge, hoursSince } from "./format.js";
import {
  DEFAULT_STATUS_LABEL,
  HIGH_PRIORITY_AGE_HOURS,
  MEDIUM_PRIORITY_AGE_HOURS,
  PRIORITY,
  PRIORITY_RANK,
  REPORT_LABELS,
  STATUS_LABELS,
  STATUS_RANK,
  STATUSES,
} from "./policy.js";
import { isOverdueFor } from "./week.js";

function statusLabel(st) {
  return Object.hasOwn(STATUS_LABELS, st)
    ? STATUS_LABELS[st]
    : DEFAULT_STATUS_LABEL;
}

function countByStatus(requests) {
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));

  for (const request of requests) {
    if (Object.hasOwn(counts, request.status)) {
      counts[request.status] += 1;
    }
  }

  return counts;
}

function countOverdue(requests, nowText) {
  return requests.filter((request) =>
    isOverdueFor(request.createdAt, nowText, request.status),
  ).length;
}

function priorityFor(impact, age) {
  if (impact === "high" || age >= HIGH_PRIORITY_AGE_HOURS) {
    return PRIORITY.HIGH;
  }
  if (impact === "medium" || age >= MEDIUM_PRIORITY_AGE_HOURS) {
    return PRIORITY.MEDIUM;
  }
  return PRIORITY.LOW;
}

function toReportRow(item, nowText) {
  const age = hoursSince(item.createdAt, nowText);
  if (Number.isNaN(age)) {
    throw new Error(`Invalid date in request ${item.id}`);
  }

  const priority = priorityFor(item.impact, age);
  return {
    id: item.id,
    priority,
    priorityRank: PRIORITY_RANK[priority],
    age,
    status: item.status,
    title: item.title,
  };
}

function compareRows(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANK[left.status] - STATUS_RANK[right.status];
}

function sortRows(rows) {
  return [...rows].sort(compareRows);
}

function formatRow(row) {
  return [
    row.id,
    row.priority,
    statusLabel(row.status),
    formatAge(row.age),
    row.title,
  ].join(REPORT_LABELS.columnSeparator);
}

function formatSummary(total, counts, overdue) {
  return [
    REPORT_LABELS.title,
    `${REPORT_LABELS.total}: ${total}`,
    ...STATUSES.map((status) => `${STATUS_LABELS[status]}: ${counts[status]}`),
    `${REPORT_LABELS.overdue}: ${overdue}`,
    REPORT_LABELS.separator,
  ];
}

function formatReport(total, counts, overdue, rows) {
  const lines = [...formatSummary(total, counts, overdue), ...rows.map(formatRow)];
  return lines.join("\n").trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const rows = Array.from(requests, (item) => toReportRow(item, nowText));
  const counts = countByStatus(requests);
  const overdue = countOverdue(requests, nowText);

  return formatReport(rows.length, counts, overdue, sortRows(rows));
}