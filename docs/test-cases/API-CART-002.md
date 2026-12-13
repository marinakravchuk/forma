# API-CART-002 — Keep different variants in separate cart lines

[Automated test](../../tests/api/cart/API-CART-002/API-CART-002.spec.ts) · [Case data](../../tests/api/cart/API-CART-002/API-CART-002.data.json)

**Tags:** @api, @cart

**Objective:** Keep different variants in separate cart lines.

## Preconditions

An anonymous visitor has one White M Core Tee in the bag.

| Steps | Expected result |
| --- | --- |
| 1. Add the selected product variant to the bag. | The bag should contain p2:p2-1-m and p2:p2-2-m lines, each with quantity one, and HTTP 200.<br>Reading the bag should return the same lines as the successful addition. |
