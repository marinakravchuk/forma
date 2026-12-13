# CART-003 — Change a product variant in the bag

[Automated test](../../tests/ui/cart/CART-003/CART-003.spec.ts) · [Case data](../../tests/ui/cart/CART-003/CART-003.data.json)

**Tags:** @ui, @cart

**Objective:** Change a product variant in the bag.

## Preconditions

The bag contains one White M Core Tee. White L stock is available.

## Entry point

Entry point: open bag

| Steps | Expected result |
| --- | --- |
| 1. Change Core Tee from size M to L. | The bag should show one White L Core Tee and Selected option: L / White. |
