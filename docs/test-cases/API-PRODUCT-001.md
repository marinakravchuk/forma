# API-PRODUCT-001 — Create a product with normalized variants

[Automated test](../../tests/api/product/API-PRODUCT-001/API-PRODUCT-001.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-001/API-PRODUCT-001.data.json)

**Tags:** @api, @product

**Objective:** Create a product with normalized variants.

## Preconditions

A seller owns an empty shop. The new tee has five White M units. Its submitted price matches the current Core Tee reference price (reference snapshot: 3200 cents).

| Steps | Expected result |
| --- | --- |
| 1. Publish the product. | Publishing should return HTTP 200, active Coverage Tee at 3200 cents and a normalized White M variant with stock five.<br>The product should belong to the authenticated seller’s shop.<br>The active catalog should contain the newly published product. |
