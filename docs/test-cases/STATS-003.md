# STATS-003 — Recalculate statistics for every reporting period

[Automated test](../../tests/ui/seller/STATS-003/STATS-003.spec.ts) · [Case data](../../tests/ui/seller/STATS-003/STATS-003.data.json)

**Tags:** @ui, @seller

**Objective:** Recalculate statistics for every reporting period.

## Preconditions

The MONO seller is signed in. Its seeded sales span multiple reporting periods and include cancelled orders and orders containing other shops’ items. Only MONO’s non-cancelled item revenue counts.

## Entry point

Entry point: open seller overview

| Steps | Expected result |
| --- | --- |
| 1. Select week statistics. | The selected period should display Last 7 days · paid orders. |
| 2. Check the metrics for the selected period. | For Last 7 days · paid orders, the shop should show revenue €100, 2 paid orders, average €50 and 4 active products. |
| 3. Select month statistics. | The selected period should display Last 30 days · paid orders. |
| 4. Check the metrics for the selected period. | For Last 30 days · paid orders, the shop should show revenue €346, 5 paid orders, average €69.20 and 4 active products. |
| 5. Select quarter statistics. | The selected period should display Last 90 days · paid orders. |
| 6. Check the metrics for the selected period. | For Last 90 days · paid orders, the shop should show revenue €482, 6 paid orders, average €80.33 and 4 active products. |
| 7. Select all statistics. | The selected period should display Last year · paid orders. |
| 8. Check the metrics for the selected period. | For Last year · paid orders, the shop should show revenue €482, 6 paid orders, average €80.33 and 4 active products. |
