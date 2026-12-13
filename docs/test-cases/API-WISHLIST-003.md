# API-WISHLIST-003 — Keep favourites private to each buyer

[Automated test](../../tests/api/wishlist/API-WISHLIST-003/API-WISHLIST-003.spec.ts) · [Case data](../../tests/api/wishlist/API-WISHLIST-003/API-WISHLIST-003.data.json)

**Tags:** @api, @wishlist

**Objective:** Keep favourites private to each buyer.

## Preconditions

The first buyer has saved Core Tee. A second buyer has no favourites.

| Steps | Expected result |
| --- | --- |
| 1. Switch to another buyer. | The second buyer should have no favourites.<br>The first buyer should retain Core Tee in favourites. |
