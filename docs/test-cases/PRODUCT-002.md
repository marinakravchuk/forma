# PRODUCT-002 — Disable purchasing an out-of-stock product

[Automated test](../../tests/ui/product/PRODUCT-002/PRODUCT-002.spec.ts) · [Case data](../../tests/ui/product/PRODUCT-002/PRODUCT-002.data.json)

**Tags:** @ui, @product

**Objective:** Disable purchasing an out-of-stock product.

## Preconditions

Coverage Tee has one White M variant with zero stock.

## Entry point

Entry point: open the out-of-stock product

| Steps | Expected result |
| --- | --- |
| 1. Inspect purchase availability. | The product should display This option is sold out.<br>Size M should be disabled because its stock is zero.<br>Add to bag should be disabled for the out-of-stock product. |
