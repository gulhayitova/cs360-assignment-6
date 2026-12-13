# Refactoring notes — CS360 Assignment 6

Branch: `refactor/code-improvement` (7 small commits, `npm test` + sample-output diff after each; see `evidence/git-log.txt`).

## Baseline (evidence/*-before.txt)
- `npm run lint`: **9 warnings** (0 errors). `npm test`: 4/4 pass. `npm start` output saved as `evidence/cli-before.txt`.

## Diagnosis — smells and exact starter lines

| # | Smell | Where (starter) | Lint evidence |
|---|-------|-----------------|---------------|
| 1 | Duplicated logic (date parsing + `/3600000`) | `src/format.js` 2–9 and `src/week.js` 6–13 | `no-magic-numbers` 3600000 (format.js 9:68, week.js 13:40) |
| 2 | Long function | `src/report.js` 28–118, `buildMaintenanceReport` (81 lines, 44 statements) | `max-lines-per-function`, `max-statements`, `complexity 17 (max 6)` at 28:8 |
| 3 | Hard-coded policy values | `report.js` 4–10 (`statusRank`), 12–26 (labels), 68 (`72`), 70 (`24`), 79 (`3/2/1`), 96–103 (report text); `week.js` 13 (`24`) | `no-magic-numbers` 72, 24, 3 |
| 4 | Unclear names / tangled branching | `report.js` 33 `d`, 34 `n`, 65 `x`, 12 `st`; lines 66–74 two branches both return `"HIGH"` | — |

## Refactors, one structural change per commit

| Commit | Req. | Change | Benefit |
|--------|------|--------|---------|
| RF-01 | RF-01 | New `elapsedHours()` in `format.js`; `hoursSince` and `isOverdueFor` both use it | Date parsing/validation lives in one place; a fix cannot be applied to only one copy |
| RF-02a | RF-02 | `countByStatus`, `countOverdue` replace 6 counters and an if/else-if chain | Counting is data-driven; adding a status no longer means a new variable and branch |
| RF-02b | RF-02 | `priorityFor`, `toReportRow` | Priority rule and row building are testable on their own |
| RF-02c | RF-02 | `compareRows`, `sortRows` | Sort order is isolated and readable |
| RF-02d | RF-02 | `formatRow`, `formatSummary`, `formatReport`; `buildMaintenanceReport` is now a short orchestrator (count → rows → sort → format) | Each step has one reason to change; no function exceeds lint limits |
| RF-03 | RF-03 | New `src/policy.js`: `MS_PER_HOUR`, `OVERDUE_AFTER_HOURS` (24), `HIGH_PRIORITY_AGE_HOURS` (72), `MEDIUM_PRIORITY_AGE_HOURS` (24), `PRIORITY`, `PRIORITY_RANK`, `STATUSES`, `STATUS_RANK`, `STATUS_LABELS`, `REPORT_LABELS` | Policy changes are one-line edits in one file; magic numbers gone |
| RF-04 | RF-04 | `isHighPriority` / `isMediumPriority` predicates (the two duplicate `"HIGH"` branches merged); `st`→`status`, `age`→`ageHours`, `item`→`request` | Branching reads like the business rule |

Note on names: `d`, `n`, `x` disappeared during RF-02 (they became `rows`, `rows.length`, `priority` when the function was split); RF-04 finished the job with the predicates and remaining renames.

## Behavior preservation
- Starter tests: 4/4 pass after every commit.
- `npm start` output identical to baseline (`evidence/cli-diff.txt`).
- `evidence/equivalence-check.mjs` compares the new `buildMaintenanceReport` to the original on 20,000 random inputs (invalid dates, unknown statuses, missing impact, ties, whitespace in titles): identical. Result in `evidence/equivalence-after.txt`.
- Edge cases deliberately kept: unknown statuses are counted in Total but in no status line and print as "Open"; `isOverdueFor` still never throws on bad dates.

## Result
- Lint: **9 warnings → 0** (`evidence/lint-after.txt`). Largest function now ~10 lines.

## GitHub evidence
Screenshots of the pushed branch, commit history and pull request are in `evidence/github/` (add before submitting).
