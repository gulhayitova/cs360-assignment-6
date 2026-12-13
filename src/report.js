import { formatAge, hoursSince } from "./format.js";
import {
  DEFAULT_STATUS_LABEL,
  PRIORITY,
  PRIORITY_RANK,
  REPORT_LABELS,
  STATUS_LABELS,
  STATUS_RANK,
  STATUSES,
  isHighPriority,
  isMediumPriority,
} from "./policy.js";
import { isOverdueFor } from "./week.js";

function statusLabel(status) {
  return Object.hasOwn(STATUS_LABELS, status)
    ? STATUS_LABELS[status]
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

function priorityFor(request, ageHours) {
  if (isHighPriority(request.impact, ageHours)) {
    return PRIORITY.HIGH;
  }
  if (isMediumPriority(request.impact, ageHours)) {
    return PRIORITY.MEDIUM;
  }
  return PRIORITY.LOW;
}

function toReportRow(request, nowText) {
  const ageHours = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(ageHours)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }

  const priority = priorityFor(request, ageHours);
  return {
    id: request.id,
    priority,
    priorityRank: PRIORITY_RANK[priority],
    ageHours,
    status: request.status,
    title: request.title,
  };
}

function compareRows(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.ageHours !== right.ageHours) {
    return right.ageHours - left.ageHours;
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
    formatAge(row.ageHours),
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

  const rows = Array.from(requests, (request) => toReportRow(request, nowText));
  const counts = countByStatus(requests);
  const overdue = countOverdue(requests, nowText);

  return formatReport(rows.length, counts, overdue, sortRows(rows));
}