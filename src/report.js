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

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const d = [];
  let n = 0;

  for (const item of requests) {
    const age = hoursSince(item.createdAt, nowText);
    if (Number.isNaN(age)) {
      throw new Error(`Invalid date in request ${item.id}`);
    }

    n += 1;

    let x;
    if (item.impact === "high") {
      x = "HIGH";
    } else if (age >= 72) {
      x = "HIGH";
    } else if (item.impact === "medium" || age >= 24) {
      x = "MEDIUM";
    } else {
      x = "LOW";
    }

    d.push({
      id: item.id,
      priority: x,
      priorityRank: x === "HIGH" ? 3 : x === "MEDIUM" ? 2 : 1,
      age,
      status: item.status,
      title: item.title,
    });
  }

  const counts = countByStatus(requests);
  const overdue = countOverdue(requests, nowText);

  d.sort((left, right) => {
    if (left.priorityRank !== right.priorityRank) {
      return right.priorityRank - left.priorityRank;
    }
    if (left.age !== right.age) {
      return right.age - left.age;
    }
    return statusRank[left.status] - statusRank[right.status];
  });

  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${n}\n`;
  reportText += `Open: ${counts.open}\n`;
  reportText += `In progress: ${counts["in-progress"]}\n`;
  reportText += `Blocked: ${counts.blocked}\n`;
  reportText += `Review: ${counts.review}\n`;
  reportText += `Done: ${counts.done}\n`;
  reportText += `Overdue: ${overdue}\n`;
  reportText += "--\n";

  for (const item of d) {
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