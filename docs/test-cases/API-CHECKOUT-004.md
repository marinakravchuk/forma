# API-CHECKOUT-004 — Reject checkout with an empty cart

[Automated test](../../tests/api/checkout/API-CHECKOUT-004/API-CHECKOUT-004.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-004/API-CHECKOUT-004.data.json)

**Tags:** @api, @checkout

**Objective:** Reject checkout with an empty cart.

## Preconditions

A buyer is signed in and their bag is empty. Recipient: Alex Example. Standard-delivery address: Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit the invalid request and verify rejection without changes. | The rejected request should return HTTP 400<br>The rejected request should report: Add items to your bag first.<br>Rejected requests should leave all orders, carts and product stock unchanged |
