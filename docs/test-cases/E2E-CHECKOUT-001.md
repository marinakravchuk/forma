# E2E-CHECKOUT-001 — Recover checkout after stock falls below the bag quantity

[Automated test](../../tests/e2e/journeys/E2E-CHECKOUT-001/E2E-CHECKOUT-001.spec.ts) · [Case data](../../tests/e2e/journeys/E2E-CHECKOUT-001/E2E-CHECKOUT-001.data.json)

**Tags:** @e2e, @checkout, @screenshots

**Objective:** Recover checkout after stock falls below the bag quantity.

## Preconditions

A signed-in buyer has two Checkout Test Tee units (White, M) in their bag, but only one unit is now in stock. Reference unit price: €32.00; standard delivery: €5.90. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open checkout

| Steps | Expected result |
| --- | --- |
| 1. Submit checkout with a quantity exceeding current stock. | Checkout should reject the stale quantity with "Product «Checkout Test Tee», M, White: stock has changed. Check your bag.".<br>The notification should repeat the stock-change rejection.<br>The bag should report that only one unit is available.<br>The rejected checkout should retain the requested quantity of two.<br>The bag should prevent increasing an already excessive quantity.<br>Rejected checkout should not display order confirmation. |
| 2. Reduce the quantity to one without re-entering the address. | The corrected bag quantity should be one.<br>The stock warning should disappear when the quantity fits current stock. |
| 3. Check the preserved contact and delivery details. | After reducing the quantity, checkout should retain Alex Example, Calle Demo 12, Madrid, 28001 and show total €37.90 and button "Place order for €37.90". |
| 4. Resubmit the corrected checkout. | The recovered checkout should confirm an order numbered FM- followed by digits.<br>The corrected checkout should display Order confirmed.<br>The stock-change error should be absent after successful submission. |
| 5. Check the corrected order quantity, delivery and total. | The recovered order should have a number matching FM- followed by digits.<br>The recovered order should contain 1 Checkout Test Tee, M, White, at €32, total €37.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
