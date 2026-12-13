# MOCK-CHECKOUT-002 — Lock checkout while an order request is pending

[Automated test](../../tests/mocked/checkout/MOCK-CHECKOUT-002/MOCK-CHECKOUT-002.spec.ts) · [Case data](../../tests/mocked/checkout/MOCK-CHECKOUT-002/MOCK-CHECKOUT-002.data.json)

**Tags:** @mocked, @checkout

**Objective:** Lock checkout while an order request is pending.

## Preconditions

A signed-in buyer has one White M Core Tee in the bag. Reference price: €32; standard delivery: €5.90. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001. The next order submission remains pending until it is released; it then reaches the real service.

## Entry point

Entry point: open checkout

| Steps | Expected result |
| --- | --- |
| 1. Fill checkout and submit the order. | The submit button should display Placing order… while the request is pending.<br>The submit button should be disabled while the request is pending.<br>The recipient name should be disabled while the request is pending.<br>The street address should be disabled while the request is pending.<br>The city should be disabled while the request is pending.<br>The postcode should be disabled while the request is pending.<br>Standard delivery should be disabled while the request is pending.<br>Pickup should be disabled while the request is pending.<br>No order confirmation should appear before the request completes. |
| 2. Release the pending request and complete checkout. | The notification should confirm an order numbered FM- followed by digits.<br>The confirmation heading should display Order confirmed.<br>The checkout error should be absent after successful submission. |
| 3. Check the confirmed order details. | The order number should be FM- followed by digits.<br>The confirmed order should show 1 × Core Tee (M, White) at €32, total €37.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
