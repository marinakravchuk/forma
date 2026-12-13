# API-CART-005 — Keep buyer and guest bags separate

[Automated test](../../tests/api/cart/API-CART-005/API-CART-005.spec.ts) · [Case data](../../tests/api/cart/API-CART-005/API-CART-005.data.json)

**Tags:** @api, @cart

**Objective:** Keep buyer and guest bags separate.

## Preconditions

A signed-in buyer has one White M Core Tee in their bag. The guest bag is empty.

| Steps | Expected result |
| --- | --- |
| 1. Sign out and inspect the guest bag. | Signing out should reveal an empty guest bag. |
| 2. Sign in and restore the buyer bag. | Signing in should restore the buyer’s one White M Core Tee. |
