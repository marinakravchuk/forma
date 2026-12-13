# CATALOG-004 — Show an empty search result

[Automated test](../../tests/ui/catalog/CATALOG-004/CATALOG-004.spec.ts) · [Case data](../../tests/ui/catalog/CATALOG-004/CATALOG-004.data.json)

**Tags:** @ui, @catalog

**Objective:** Show an empty search result.

## Preconditions

The current catalog contains no match for no-matching-piece-xyz in product names, descriptions or brand names. Expected names and counts below refer to this reference catalog.

## Entry point

Entry point: open collection

| Steps | Expected result |
| --- | --- |
| 1. Search for the requested product. | The search result counter should display 0 pieces in the collection. |
| 2. Compare the displayed products and count with the catalog. | Search for no-matching-piece-xyz should show no products and 0 pieces in the collection. |
