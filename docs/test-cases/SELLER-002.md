# SELLER-002 — Save product edits without reloading

[Automated test](../../tests/ui/seller/SELLER-002/SELLER-002.spec.ts) · [Case data](../../tests/ui/seller/SELLER-002/SELLER-002.data.json)

**Tags:** @ui, @seller

**Objective:** Save product edits without reloading.

## Preconditions

A seller owns Coverage Tee at €45. The updated name is Updated Coverage Tee. The submitted new price matches the current Abstract Shirt reference price (reference snapshot: €74).

## Entry point

Entry point: open seller products

| Steps | Expected result |
| --- | --- |
| 1. Edit the product name and price, then save. | The dashboard should show Updated Coverage Tee at €74, On sale, and Product changes saved. |
