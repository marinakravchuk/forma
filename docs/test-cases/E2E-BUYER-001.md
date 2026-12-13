# E2E-BUYER-001 — Buy from the catalog and find the purchase in order history

[Automated test](../../tests/e2e/journeys/E2E-BUYER-001/E2E-BUYER-001.spec.ts) · [Case data](../../tests/e2e/journeys/E2E-BUYER-001/E2E-BUYER-001.data.json)

**Tags:** @e2e, @checkout, @screenshots

**Objective:** Buy from the catalog and find the purchase in order history.

## Preconditions

A signed-in buyer has an empty bag and no orders. The catalog contains Core Tee, including an available White M variant with at least two units. Reference unit price: €32; standard delivery: €5.90 below €120. Search: core tee. Order: two White M units, delivered to Alex Example, Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open collection

| Steps | Expected result |
| --- | --- |
| 1. Search the collection for the product. | Search should show exactly these products: Core Tee. |
| 2. Open the product and check its name and price. | The product page should show Core Tee at €32. |
| 3. Select White and size M. | White should be the selected colour.<br>M should be the selected size. |
| 4. Add the selected product to the bag. | Adding the product should display Added to bag. |
| 5. Inspect the item in the bag. | The bag should contain one White M Core Tee after adding it. |
| 6. Open the full bag and increase the quantity to two. | The bag quantity should become two. |
| 7. Verify the updated bag and total. | The bag should show 2 White M Core Tee, total €69.90, and label "Open bag, items: 2". |
| 8. Proceed to checkout and fill contact and delivery details. | Standard delivery should be selected.<br>Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90". |
| 9. Submit the order and check confirmation. | The notification should confirm an order numbered FM- followed by digits.<br>The order should display Order confirmed.<br>The order number should be FM- followed by digits. |
| 10. Check the purchased items, delivery and total. | The order should contain 2 White M Core Tee at €32 each, total €69.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
| 11. Open order history and count the purchases. | Order history should contain exactly one purchase. |
| 12. Compare the history entry with the confirmed order. | The single history card should reference the confirmed order number, show 2 pcs., total €69.90, and status New. |
