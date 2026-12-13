# API-CART-003 — Change quantity and remove a cart line

[Automated test](../../tests/api/cart/API-CART-003/API-CART-003.spec.ts) · [Case data](../../tests/api/cart/API-CART-003/API-CART-003.data.json)

**Tags:** @api, @cart

**Objective:** Change quantity and remove a cart line.

## Preconditions

An anonymous visitor has one White M Core Tee in the bag; its stock permits three units.

| Steps | Expected result |
| --- | --- |
| 1. Change the quantity to three. | The bag quantity should become three with HTTP 200. |
| 2. Remove the line by setting its quantity to zero. | Removing the final line should return HTTP 200 and an empty bag.<br>The saved bag should remain empty. |
