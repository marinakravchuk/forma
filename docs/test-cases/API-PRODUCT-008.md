# API-PRODUCT-008 — Preserve purchased item snapshots after catalog edits

[Automated test](../../tests/api/product/API-PRODUCT-008/API-PRODUCT-008.spec.ts) · [Case data](../../tests/api/product/API-PRODUCT-008/API-PRODUCT-008.data.json)

**Tags:** @api, @product

**Objective:** Preserve purchased item snapshots after catalog edits.

## Preconditions

Catalog prices and derived amounts below identify the reference snapshot; runtime expectations use prices obtained before the scenario. A buyer has purchased Core Tee at €32 with €5.90 shipping. MONO changes the catalog name to Renamed Core Tee and price to €99.99.

| Steps | Expected result |
| --- | --- |
| 1. Change the purchased product name and price. | The seller product update should return HTTP 200.<br>The existing order should preserve its original Core Tee name, 3200-cent unit price, totals and all other order data. |
