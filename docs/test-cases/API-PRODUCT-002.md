# API-PRODUCT-002 — Update product fields without losing unchanged data

[Automated test](../../tests/api/product/API-PRODUCT-002/API-PRODUCT-002.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-002/API-PRODUCT-002.data.json)

**Tags:** @api, @product

**Objective:** Update product fields without losing unchanged data.

## Preconditions

A seller owns Coverage Tee at 4500 cents with five White M units. The new name is Updated Coverage Tee and the new price is 5100 cents.

| Steps | Expected result |
| --- | --- |
| 1. Update the product name and price. | Updating the owned product should return HTTP 200.<br>The updated product should have the new name and price while retaining variants, category and identity.<br>The catalog should immediately return the updated product. |
