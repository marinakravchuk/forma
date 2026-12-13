# API-CHECKOUT-028 — Reject malformed checkout JSON

[Automated test](../../tests/api/checkout/API-CHECKOUT-028/API-CHECKOUT-028.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-028/API-CHECKOUT-028.data.json)

**Tags:** @api, @checkout

**Objective:** Reject malformed checkout JSON.

## Preconditions

A buyer has one White M Core Tee in the bag. The checkout request contains incomplete JSON: {"name":.

| Steps | Expected result |
| --- | --- |
| 1. Submit the invalid request and verify rejection without changes. | The rejected request should return HTTP 400<br>The rejected request should report: Invalid JSON.<br>Rejected requests should leave all orders, carts and product stock unchanged |
