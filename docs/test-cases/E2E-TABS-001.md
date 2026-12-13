# E2E-TABS-001 — Reject a stale checkout after the same bag was purchased in another tab

[Automated test](../../tests/e2e/multitab/E2E-TABS-001/E2E-TABS-001.spec.ts) · [Case data](../../tests/e2e/multitab/E2E-TABS-001/E2E-TABS-001.data.json)

**Tags:** @e2e, @multitab, @checkout

**Objective:** Reject a stale checkout after the same bag was purchased in another tab.

## Preconditions

Tabs A and B share the same signed-in buyer session. The buyer has no orders and has two Core Tee units (White, M) in their bag. Catalog reference price: €32.00 per unit. Standard delivery costs €5.90 below a €120 subtotal. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open checkout in two tabs

| Steps | Expected result |
| --- | --- |
| 1. Fill both checkout forms for the same buyer and bag. | Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90". |
| 2. Complete the purchase in tab A. | The purchase should display a confirmation notification with an FM order number.<br>The completed purchase should display Order confirmed.<br>The created order should have an FM number followed by digits. |
| 3. Submit the already-filled checkout in tab B. | Tab B should reject the consumed bag with Add items to your bag first.<br>Tab B should display the same empty-bag rejection notification.<br>The stale submission should not produce a second confirmation. |
| 4. Compare the retained form in tab B and the confirmation in tab A. | Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90".<br>The successful tab should retain the original confirmed order number. |
| 5. Verify the original purchase details in tab A. | The order should contain 2 White M Core Tee at €32 each, total €69.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
| 6. Open order history in tab A and count purchases. | Order history should contain exactly one completed purchase. |
| 7. Match the history entry to the confirmed purchase. | The single history card should reference the confirmed order number, show 2 pcs., total €69.90, and status New. |
