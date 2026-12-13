# API-CART-001 — Merge repeated additions of the same variant

[Automated test](../../tests/api/cart/API-CART-001/API-CART-001.spec.ts) · [Case data](../../tests/api/cart/API-CART-001/API-CART-001.data.json)

**Tags:** @api, @cart

**Objective:** Merge repeated additions of the same variant.

## Preconditions

An anonymous visitor has one White M Core Tee in the bag.

| Steps | Expected result |
| --- | --- |
| 1. Add the selected product variant to the bag. | The bag should contain one p2:p2-1-m line with quantity two and HTTP 200.<br>Reading the bag should return the same lines as the successful addition. |
