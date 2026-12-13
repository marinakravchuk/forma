# API-CART-007 — Cap merged guest quantities at available stock

[Automated test](../../tests/api/cart/API-CART-007/API-CART-007.spec.ts) · [Case data](../../tests/api/cart/API-CART-007/API-CART-007.data.json)

**Tags:** @api, @cart

**Objective:** Cap merged guest quantities at available stock.

## Preconditions

The buyer bag contains six White M Core Tees and the guest bag contains five. Only eight units are in stock.

| Steps | Expected result |
| --- | --- |
| 1. Sign in and merge the two bags. | The merged bag should contain one White M Core Tee line capped at the eight available units. |
