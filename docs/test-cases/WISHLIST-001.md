# WISHLIST-001 — Save and remove a favourite immediately

[Automated test](../../tests/ui/wishlist/WISHLIST-001/WISHLIST-001.spec.ts) · [Case data](../../tests/ui/wishlist/WISHLIST-001/WISHLIST-001.data.json)

**Tags:** @ui, @wishlist

**Objective:** Save and remove a favourite immediately.

## Preconditions

Core Tee is available. The visitor has no favourites.

## Entry point

Entry point: open Core Tee

| Steps | Expected result |
| --- | --- |
| 1. Save Core Tee to favourites. | The latest notification should read Saved to favourites. |
| 2. Inspect the saved product and the header count. | Core Tee should be selected, Saved to favourites should appear, and the header should show one favourite. |
| 3. Remove Core Tee from favourites. | The latest notification should read Removed from favourites. |
| 4. Inspect the removed product and the header count. | Core Tee should be unselected, Removed from favourites should appear, and the header should have no favourite count. |
