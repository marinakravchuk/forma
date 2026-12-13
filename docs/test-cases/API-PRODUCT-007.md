# API-PRODUCT-007 — Remove obsolete variants from existing bags

[Automated test](../../tests/api/product/API-PRODUCT-007/API-PRODUCT-007.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-007/API-PRODUCT-007.data.json)

**Tags:** @api, @product

**Objective:** Remove obsolete variants from existing bags.

## Preconditions

Coverage Tee has White M and L variants. A buyer has one M in their bag. The product’s seller is signed in.

| Steps | Expected result |
| --- | --- |
| 1. Remove the M variant from the product. | Updating variants should return HTTP 200 and retain only White L with stock five.<br>The buyer bag should no longer contain the removed M variant. |
