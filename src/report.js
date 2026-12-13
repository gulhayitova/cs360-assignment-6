import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";

const statusRank = {
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
};

function statusLabel(st) {
  if (st === "in-progress") {
    return "In progress";
  }
  if (st === "blocked") {
    return "Blocked";
  }
  if (st === "review") {
    return "Review";
  }
  if (st === "done") {
    return "Done";
  }
  return "Open";
}

const STATUSES = ["open", "in-progress", "blocked", "review", "done"];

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
  if (impact === "high" || age >= 72) {
    return "HIGH";
  }
  if (impact === "medium" || age >= 24) {
    return "MEDIUM";
  }
  return "LOW";
}

function priorityRankOf(priority) {
  if (priority === "HIGH") {
    return 3;
  }
  return priority === "MEDIUM" ? 2 : 1;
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
    priorityRank: priorityRankOf(priority),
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
  return statusRank[left.status] - statusRank[right.status];
}

function sortRows(rows) {
  return [...rows].sort(compareRows);
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const d = Array.from(requests, (item) => toReportRow(item, nowText));
  const n = d.length;
  const counts = countByStatus(requests);
  const overdue = countOverdue(requests, nowText);

  const rows = sortRows(d);

  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${n}\n`;
  reportText += `Open: ${counts.open}\n`;
  reportText += `In progress: ${counts["in-progress"]}\n`;
  reportText += `Blocked: ${counts.blocked}\n`;
  reportText += `Review: ${counts.review}\n`;
  reportText += `Done: ${counts.done}\n`;
  reportText += `Overdue: ${overdue}\n`;
  reportText += "--\n";

  for (const item of rows) {
    reportText += [
      item.id,
      item.priority,
      statusLabel(item.status),
      formatAge(item.age),
      item.title,
    ].join(" | ");
    reportText += "\n";
  }

  return reportText.trimEnd();
}