# API-PRODUCT-004 — Validate product fields and variants

[Automated test](../../tests/api/product/API-PRODUCT-004/API-PRODUCT-004.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-004/API-PRODUCT-004.data.json)

**Tags:** @api, @product

**Objective:** Validate product fields and variants.

## Preconditions

A seller owns a shop. Invalid product names, prices, categories, sizes, variant combinations, variant IDs and stock are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject short name. | short name should return HTTP 400: Product names must contain at least 3 characters.<br>Rejected product data should leave the workspace unchanged. |
| 2. Reject zero price. | zero price should return HTTP 400: Enter a positive price in euro cents.<br>Rejected product data should leave the workspace unchanged. |
| 3. Reject invalid category. | invalid category should return HTTP 400: Choose a category.<br>Rejected product data should leave the workspace unchanged. |
| 4. Reject empty variants. | empty variants should return HTTP 400: Add at least one size and colour.<br>Rejected product data should leave the workspace unchanged. |
| 5. Reject duplicate combinations. | duplicate combinations should return HTTP 400: This size and colour already exist.<br>Rejected product data should leave the workspace unchanged. |
| 6. Reject negative stock. | negative stock should return HTTP 400: Stock must be a non-negative whole number.<br>Rejected product data should leave the workspace unchanged. |
| 7. Reject blank size. | blank size should return HTTP 400: Specify a size and colour for each variant.<br>Rejected product data should leave the workspace unchanged. |
| 8. Reject duplicate variant IDs. | duplicate variant IDs should return HTTP 400: Each variant needs a unique ID.<br>Rejected product data should leave the workspace unchanged. |
