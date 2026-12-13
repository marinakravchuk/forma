# API-PRODUCT-005 — Reject edits to another seller’s product

[Automated test](../../tests/api/product/API-PRODUCT-005/API-PRODUCT-005.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-005/API-PRODUCT-005.data.json)

**Tags:** @api, @product

**Objective:** Reject edits to another seller’s product.

## Preconditions

A seller is signed in. Core Tee belongs to MONO, a different shop.

| Steps | Expected result |
| --- | --- |
| 1. Attempt to edit another shop’s Core Tee. | Editing another shop’s product should return HTTP 400: You can only edit products in your shop.<br>The rejected edit should leave the workspace unchanged. |
| 2. Attempt to archive another shop’s Core Tee. | Archiving another shop’s product should return HTTP 400: You can only archive your own products.<br>The rejected archive should leave the workspace unchanged. |
