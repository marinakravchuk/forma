# API-WISHLIST-001 — Toggle a favourite on and off

[Automated test](../../tests/api/wishlist/API-WISHLIST-001/API-WISHLIST-001.spec.ts) · [Case data](../../tests/api/wishlist/API-WISHLIST-001/API-WISHLIST-001.data.json)

**Tags:** @api, @wishlist

**Objective:** Toggle a favourite on and off.

## Preconditions

An anonymous visitor has no favourites.

| Steps | Expected result |
| --- | --- |
| 1. Save Core Tee to favourites. | Saving Core Tee should return HTTP 200.<br>Favourites should contain exactly one product.<br>Favourites should contain Core Tee (p2). |
| 2. Remove Core Tee from favourites. | Removing Core Tee should return HTTP 200.<br>Favourites should be empty after removing Core Tee. |
