# API-CHECKOUT-010 — Reject adding quantity above available stock

[Automated test](../../tests/api/checkout/API-CHECKOUT-010/API-CHECKOUT-010.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-010/API-CHECKOUT-010.data.json)

**Tags:** @api, @checkout

**Objective:** Reject adding quantity above available stock.

## Preconditions

A signed-in buyer has one White M Core Tee in the bag. Available stock is eight units. The additional requested quantity is 9999.

| Steps | Expected result |
| --- | --- |
| 1. Submit the invalid request and verify rejection without changes. | The rejected request should return HTTP 400<br>The rejected request should report: Remaining stock for this size and colour: 8 pcs.<br>Rejected requests should leave all orders, carts and product stock unchanged |
