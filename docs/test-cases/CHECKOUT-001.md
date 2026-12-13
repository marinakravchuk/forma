# CHECKOUT-001 — Place a demo order with standard delivery

[Automated test](../../tests/ui/checkout/CHECKOUT-001/CHECKOUT-001.spec.ts) · [Case data](../../tests/ui/checkout/CHECKOUT-001/CHECKOUT-001.data.json)

**Tags:** @ui, @checkout, @screenshots

**Objective:** Place a demo order with standard delivery.

## Preconditions

A buyer is signed in and has one White M Core Tee in the bag. Reference catalog price: €32. Standard delivery: €5.90 below €120. Recipient: Alex Example. Address: Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open checkout

| Steps | Expected result |
| --- | --- |
| 1. Fill checkout and submit the order. | The submit button should display "Place order for €37.90" before submission; after submission, the success notification text should match ^Order FM-\d+ confirmed\.$, and the confirmation heading should read "Order confirmed.". |
| 2. Check order details. | The displayed order should contain exactly 1 item(s): Core Tee (Size M · White), 1 pcs. × €32. Delivery recipient: Alex Example. Delivery address: Calle Demo 12, Madrid, 28001. Order total: €37.90. Order number should match ^FM-\d+$. Bag label: "Open bag, items: 0". |
