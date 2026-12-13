# CART-002 — Remove the final bag item immediately

[Automated test](../../tests/ui/cart/CART-002/CART-002.spec.ts) · [Case data](../../tests/ui/cart/CART-002/CART-002.data.json)

**Tags:** @ui, @cart

**Objective:** Remove the final bag item immediately.

## Preconditions

The bag contains only one White M Core Tee.

## Entry point

Entry point: open bag

| Steps | Expected result |
| --- | --- |
| 1. Remove Core Tee from the bag. | The page should show Your bag is empty.<br>The header bag counter should be zero. |
