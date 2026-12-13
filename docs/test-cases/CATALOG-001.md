# CATALOG-001 — Filter the collection by category

[Automated test](../../tests/ui/catalog/CATALOG-001/CATALOG-001.spec.ts) · [Case data](../../tests/ui/catalog/CATALOG-001/CATALOG-001.data.json)

**Tags:** @ui, @smoke, @catalog

**Objective:** Filter the collection by category.

## Preconditions

The current catalog contains products in the Trousers category. Category input: Trousers. Expected names and counts below refer to the current reference catalog.

## Entry point

Entry point: open collection

| Steps | Expected result |
| --- | --- |
| 1. Select the Trousers category. | The filtered collection counter should display 1 piece in the collection. |
| 2. Compare the displayed products and count with the catalog. | The Trousers collection should contain Easy Day Trousers and show 1 piece in the collection. |
