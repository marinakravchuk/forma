# SELLER-001 — Publish a product from the seller dashboard

[Automated test](../../tests/ui/seller/SELLER-001/SELLER-001.spec.ts) · [Case data](../../tests/ui/seller/SELLER-001/SELLER-001.data.json)

**Tags:** @ui, @seller, @screenshots

**Objective:** Publish a product from the seller dashboard.

## Preconditions

A seller owns an empty shop. New product: Coverage Tee, stock S=2, M=3, L=4. Its submitted price matches the current Core Tee reference price (reference snapshot: €32).

## Entry point

Entry point: open seller products

| Steps | Expected result |
| --- | --- |
| 1. Fill the new product form and publish the product. | The dashboard should show Coverage Tee at €32, On sale, and Product added to your collection. |
