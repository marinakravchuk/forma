# CATALOG-003 — Sort products by price in both directions

[Automated test](../../tests/ui/catalog/CATALOG-003/CATALOG-003.spec.ts) · [Case data](../../tests/ui/catalog/CATALOG-003/CATALOG-003.data.json)

**Tags:** @ui, @catalog

**Objective:** Sort products by price in both directions.

## Preconditions

The current catalog contains active products with different prices. The expected order below refers to the current reference catalog and its prices.

## Entry point

Entry point: open collection

| Steps | Expected result |
| --- | --- |
| 1. Sort the collection from lowest to highest price. | The ascending collection should be: Core Tee, Night Shift Tee, Volume Tee, Earth Print Tee, Racers Club Tee, Field Notes Tee, Weekend Shirt, Abstract Shirt, Form Study Shirt, Easy Day Trousers, City Volume Tee, Field Cargo Tee, Layer Shirt, Common Ground Tee, North Graphic Tee, Soft Structure Shirt. |
| 2. Sort the collection from highest to lowest price. | The descending collection should be: Soft Structure Shirt, North Graphic Tee, Common Ground Tee, Layer Shirt, Field Cargo Tee, City Volume Tee, Easy Day Trousers, Form Study Shirt, Abstract Shirt, Weekend Shirt, Field Notes Tee, Racers Club Tee, Earth Print Tee, Volume Tee, Night Shift Tee, Core Tee. |
