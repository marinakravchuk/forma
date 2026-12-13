# API-CHECKOUT-011 — Reject checkout after stock falls below cart quantity

[Automated test](../../tests/api/checkout/API-CHECKOUT-011/API-CHECKOUT-011.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-011/API-CHECKOUT-011.data.json)

**Tags:** @api, @checkout

**Objective:** Reject checkout after stock falls below cart quantity.

## Preconditions

A buyer has two White M Checkout Test Tees in the bag, each priced at 3200 cents. Stock was reduced from three to one after the items were added. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit checkout with stale stock and verify no partial changes. | Checkout exceeding the current stock should return HTTP 400<br>The rejection should identify the product whose stock changed<br>Rejected checkout should preserve the stale cart, current inventory and existing orders |
