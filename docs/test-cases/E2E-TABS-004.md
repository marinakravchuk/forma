# E2E-TABS-004 — Submit the same checkout concurrently from two tabs without duplicating the purchase

[Automated test](../../tests/e2e/multitab/E2E-TABS-004/E2E-TABS-004.spec.ts) · [Case data](../../tests/e2e/multitab/E2E-TABS-004/E2E-TABS-004.data.json)

**Tags:** @e2e, @multitab, @checkout

**Objective:** Submit the same checkout concurrently from two tabs without duplicating the purchase.

## Preconditions

Tabs A and B share the same signed-in buyer session. The buyer has no orders and has two Core Tee units (White, M) in their bag. Catalog reference price: €32.00 per unit. Standard delivery costs €5.90 below a €120 subtotal. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open checkout in two tabs

| Steps | Expected result |
| --- | --- |
| 1. Fill both checkout forms for the same buyer and bag. | Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90". |
| 2. Submit both checkout forms concurrently. | Tab A should reach either order confirmation or the consumed-bag rejection.<br>Tab B should reach either order confirmation or the consumed-bag rejection. |
| 3. Compare both outcomes and validate the confirmed order number. | Exactly one tab should confirm the order and the other should report the empty-bag error, regardless of which click wins.<br>The successful tab should show an FM order number followed by digits. |
| 4. Inspect the successful purchase and the rejected form. | The order should contain 2 White M Core Tee at €32 each, total €69.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag.<br>Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90". |
| 5. Open order history in the successful tab and count purchases. | Order history should contain exactly one completed purchase after two concurrent submissions. |
| 6. Match the history entry to the confirmed purchase. | The single history card should reference the confirmed order number, show 2 pcs., total €69.90, and status New. |
