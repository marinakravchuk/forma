# STATS-001 — Show empty statistics for a new shop

[Automated test](../../tests/ui/seller/STATS-001/STATS-001.spec.ts) · [Case data](../../tests/ui/seller/STATS-001/STATS-001.data.json)

**Tags:** @ui, @seller

**Objective:** Show empty statistics for a new shop.

## Preconditions

A new seller shop has no products, sales or customers.

## Entry point

Entry point: open seller overview

| Steps | Expected result |
| --- | --- |
| 1. Inspect the new shop statistics. | A new shop should show revenue €0, zero orders, average €0, zero active products, zero items/customers, No sales yet. and no bestselling products. |
