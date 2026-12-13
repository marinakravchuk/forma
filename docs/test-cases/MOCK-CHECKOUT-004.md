# MOCK-CHECKOUT-004 — Preserve checkout after a connection failure

[Automated test](../../tests/mocked/checkout/MOCK-CHECKOUT-004/MOCK-CHECKOUT-004.spec.ts) · [Case data](../../tests/mocked/checkout/MOCK-CHECKOUT-004/MOCK-CHECKOUT-004.data.json)

**Tags:** @mocked, @checkout

**Objective:** Preserve checkout after a connection failure.

## Preconditions

A signed-in buyer has one White M Core Tee in the bag. Reference price: €32; standard delivery: €5.90. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001. The next order submission encounters a simulated connection failure before reaching the service.

## Entry point

Entry point: open checkout

| Steps | Expected result |
| --- | --- |
| 1. Fill checkout and submit the order. | Checkout should show "Failed to fetch" in the form and notification.<br>The error notification should repeat the checkout error.<br>No order confirmation should appear after the failed submission. |
| 2. Check retained checkout data and retry controls. | The submit button should be enabled for another attempt.<br>The submit button should display "Place order for €37.90".<br>The recipient name should remain editable after the failure.<br>Standard delivery should remain selected after the failure.<br>Checkout should retain Alex Example, Calle Demo 12, Madrid, 28001 and 1 × Core Tee, with total €37.90 and bag label "Open bag, items: 1". |
