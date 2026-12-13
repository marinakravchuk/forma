# API-CART-004 — Validate cart quantity changes

[Automated test](../../tests/api/cart/API-CART-004/API-CART-004.spec.ts) · [Case data](../../tests/api/cart/API-CART-004/API-CART-004.data.json)

**Tags:** @api, @cart

**Objective:** Validate cart quantity changes.

## Preconditions

The bag contains one White M Core Tee. Invalid quantity inputs are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject missing line. | missing line should return HTTP 400: This item is no longer in your bag.<br>Rejected quantity changes should preserve orders, bags and stock. |
| 2. Reject negative quantity. | negative quantity should return HTTP 400: Enter a whole number.<br>Rejected quantity changes should preserve orders, bags and stock. |
| 3. Reject fractional quantity. | fractional quantity should return HTTP 400: Invalid quantity.<br>Rejected quantity changes should preserve orders, bags and stock. |
| 4. Reject quantity above stock. | quantity above stock should return HTTP 400: Not enough stock in this size and colour.<br>Rejected quantity changes should preserve orders, bags and stock. |
