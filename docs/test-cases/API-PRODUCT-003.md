# API-PRODUCT-003 — Archive and restore an owned product

[Automated test](../../tests/api/product/API-PRODUCT-003/API-PRODUCT-003.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-003/API-PRODUCT-003.data.json)

**Tags:** @api, @product

**Objective:** Archive and restore an owned product.

## Preconditions

A seller owns an active Coverage Tee.

| Steps | Expected result |
| --- | --- |
| 1. Archive the product. | Archiving should return HTTP 200.<br>Archiving should set active to the boolean false.<br>The archived product should be absent from the active catalog. |
| 2. Restore the product. | Restoring should return HTTP 200.<br>Restoring should set active to the boolean true.<br>The restored product should reappear in the active catalog. |
