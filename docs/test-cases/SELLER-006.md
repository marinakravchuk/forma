# SELLER-006 — Filter the seller order list by status

[Automated test](../../tests/ui/seller/SELLER-006/SELLER-006.spec.ts) · [Case data](../../tests/ui/seller/SELLER-006/SELLER-006.data.json)

**Tags:** @ui, @seller

**Objective:** Filter the seller order list by status.

## Preconditions

A seller has exactly two orders: one New and one Processing. Seeded orders belong to other shops and must not appear.

## Entry point

Entry point: open seller orders

| Steps | Expected result |
| --- | --- |
| 1. Filter new orders. | The new-order filter should show only the prepared new order.<br>The new-order filter should show 1 orders. |
| 2. Filter processing orders. | The processing filter should show only the prepared processing order.<br>The processing filter should show 1 orders. |
| 3. Show all shop orders. | All statuses should show 2 orders. |
| 4. Compare the displayed order numbers with the prepared orders. | The complete list should contain exactly the prepared new and processing order numbers. |
