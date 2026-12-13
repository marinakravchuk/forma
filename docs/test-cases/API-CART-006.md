# API-CART-006 — Reject unavailable products and variants

[Automated test](../../tests/api/cart/API-CART-006/API-CART-006.spec.ts) · [Case data](../../tests/api/cart/API-CART-006/API-CART-006.data.json)

**Tags:** @api, @cart

**Objective:** Reject unavailable products and variants.

## Preconditions

An anonymous visitor has an empty bag. Unknown products, unknown variants and variants from another product are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject missing product. | missing product should return HTTP 400: This size and colour are unavailable.<br>The unavailable option should not change the workspace. |
| 2. Reject missing variant. | missing variant should return HTTP 400: This size and colour are unavailable.<br>The unavailable option should not change the workspace. |
| 3. Reject variant belonging to another product. | variant belonging to another product should return HTTP 400: This size and colour are unavailable.<br>The unavailable option should not change the workspace. |
