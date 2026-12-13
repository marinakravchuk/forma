# API-WISHLIST-002 — Reject a nonexistent favourite

[Automated test](../../tests/api/wishlist/API-WISHLIST-002/API-WISHLIST-002.spec.ts) · [Case data](../../tests/api/wishlist/API-WISHLIST-002/API-WISHLIST-002.data.json)

**Tags:** @api, @wishlist

**Objective:** Reject a nonexistent favourite.

## Preconditions

An anonymous visitor has no favourites. Product missing-product does not exist.

| Steps | Expected result |
| --- | --- |
| 1. Save a nonexistent product to favourites. | An unknown favourite should return HTTP 400: Product not found.<br>The failed favourite action should leave the workspace unchanged. |
