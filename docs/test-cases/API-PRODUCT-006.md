# API-PRODUCT-006 — Reject buyer access to product management

[Automated test](../../tests/api/product/API-PRODUCT-006/API-PRODUCT-006.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-006/API-PRODUCT-006.data.json)

**Tags:** @api, @product

**Objective:** Reject buyer access to product management.

## Preconditions

A buyer is signed in and has no seller shop.

| Steps | Expected result |
| --- | --- |
| 1. Attempt to publish a product as a buyer. | A buyer product submission should return HTTP 400: Open the seller dashboard to use this feature.<br>The rejected buyer action should leave the workspace unchanged. |
