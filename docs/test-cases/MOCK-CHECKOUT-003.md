# MOCK-CHECKOUT-003 — Submit an order successfully after a server error

[Automated test](../../tests/mocked/checkout/MOCK-CHECKOUT-003/MOCK-CHECKOUT-003.spec.ts) · [Case data](../../tests/mocked/checkout/MOCK-CHECKOUT-003/MOCK-CHECKOUT-003.data.json)

**Tags:** @mocked, @checkout, @screenshots

**Objective:** Submit an order successfully after a server error.

## Preconditions

A signed-in buyer has one White M Core Tee in the bag. Reference price: €32; standard delivery: €5.90. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001. The first order submission receives a simulated server error: "Orders are temporarily unavailable. Please try again." The next submission reaches the real service.

## Entry point

Entry point: open checkout

| Steps | Expected result |
| --- | --- |
| 1. Fill checkout and submit the order. | Checkout should show "Orders are temporarily unavailable. Please try again." in the form and notification.<br>The error notification should repeat the checkout error.<br>No order confirmation should appear after the failed submission. |
| 2. Check retained checkout data and retry controls. | The submit button should be enabled for another attempt.<br>The submit button should display "Place order for €37.90".<br>The recipient name should remain editable after the failure.<br>Standard delivery should remain selected after the failure.<br>Checkout should retain Alex Example, Calle Demo 12, Madrid, 28001 and 1 × Core Tee, with total €37.90 and bag label "Open bag, items: 1". |
| 3. Submit the retained checkout again. | The notification should confirm an order numbered FM- followed by digits.<br>The confirmation heading should display Order confirmed.<br>The checkout error should be absent after successful submission. |
| 4. Check the confirmed order details. | The order number should be FM- followed by digits.<br>The confirmed order should show 1 × Core Tee (M, White) at €32, total €37.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
