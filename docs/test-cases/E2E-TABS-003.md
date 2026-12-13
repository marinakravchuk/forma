# E2E-TABS-003 — Prevent a stale quantity action from restoring a removed item and buy a replacement

[Automated test](../../tests/e2e/multitab/E2E-TABS-003/E2E-TABS-003.spec.ts) · [Case data](../../tests/e2e/multitab/E2E-TABS-003/E2E-TABS-003.data.json)

**Tags:** @e2e, @multitab, @cart, @checkout

**Objective:** Prevent a stale quantity action from restoring a removed item and buy a replacement.

## Preconditions

Tabs A and B share the same signed-in buyer session. The buyer has no orders and has two Core Tee units (White, M) in their bag. Catalog reference price: €32.00 per unit. Standard delivery costs €5.90 below a €120 subtotal. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001. Replacement: one Earth Print Tee, Chocolate, M; catalog reference price: €42.00.

## Entry point

Entry point: open the bag in two tabs

| Steps | Expected result |
| --- | --- |
| 1. Read the bag quantity in tab A. | Tab A should hold the old two-unit bag before removal. |
| 2. Remove the shared bag item in tab B. | Removing the only item in tab B should display Your bag is empty.<br>Tab B should show a zero bag count after removal. |
| 3. Increase the removed item quantity in the stale tab A. | The stale quantity update should report This item is no longer in your bag.<br>The rejected update should not display an increment to three. |
| 4. Add a different product in tab A and inspect the resulting bag. | Adding the replacement should display Added to bag.<br>The current bag should contain only the replacement product; the removed Core Tee should not return.<br>The replacement should have quantity one.<br>The current bag should contain one unit after adding the replacement. |
| 5. Purchase only the replacement through tab A. | The purchase should display a confirmation notification with an FM order number.<br>The completed purchase should display Order confirmed.<br>The created order should have an FM number followed by digits. |
| 6. Verify the replacement order without the removed item. | The order should contain 1 Chocolate M Earth Print Tee at €42 each, total €47.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
| 7. Open order history in tab A and count purchases. | Order history should contain exactly one completed purchase. |
| 8. Match the history entry to the confirmed purchase. | The single history card should reference the confirmed order number, show 1 pcs., total €47.90, and status New. |
