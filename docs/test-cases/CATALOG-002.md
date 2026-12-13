# CATALOG-002 — Search the collection

[Automated test](../../tests/ui/catalog/CATALOG-002/CATALOG-002.spec.ts) · [Case data](../../tests/ui/catalog/CATALOG-002/CATALOG-002.data.json)

**Tags:** @ui, @catalog

**Objective:** Search the collection.

## Preconditions

The current catalog contains product names, descriptions and brand names. Search query: core tee. Expected names and counts below refer to the current reference catalog.

## Entry point

Entry point: open collection

| Steps | Expected result |
| --- | --- |
| 1. Search for the requested product. | The search result counter should display 1 piece in the collection. |
| 2. Compare the displayed products and count with the catalog. | Search for core tee should show Core Tee and 1 piece in the collection. |
