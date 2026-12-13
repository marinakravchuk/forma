# API-CHECKOUT-001 — Reject checkout without authentication

[Automated test](../../tests/api/checkout/API-CHECKOUT-001/API-CHECKOUT-001.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-001/API-CHECKOUT-001.data.json)

**Tags:** @api, @checkout

**Objective:** Reject checkout without authentication.

## Preconditions

An anonymous visitor has one White M Core Tee in the bag. Recipient: Alex Example. Standard-delivery address: Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit the invalid request and verify rejection without changes. | The rejected request should return HTTP 401<br>The rejected request should report: Sign in to continue.<br>Rejected requests should leave all orders, carts and product stock unchanged |
