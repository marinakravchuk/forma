# CART-001 — Update bag quantity and totals immediately

[Automated test](../../tests/ui/cart/CART-001/CART-001.spec.ts) · [Case data](../../tests/ui/cart/CART-001/CART-001.data.json)

**Tags:** @ui, @cart

**Objective:** Update bag quantity and totals immediately.

## Preconditions

The bag contains one White M Core Tee. Its reference catalog price is €32; standard shipping is €5.90.

## Entry point

Entry point: open bag

| Steps | Expected result |
| --- | --- |
| 1. Increase the quantity to two. | The bag quantity should become two. |
| 2. Verify the updated bag quantity and total. | The bag should show quantity 2 and total €69.90 without reloading. |
