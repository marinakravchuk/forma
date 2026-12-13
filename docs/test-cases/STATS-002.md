# STATS-002 — Exclude cancelled orders and shipping from shop revenue

[Automated test](../../tests/ui/seller/STATS-002/STATS-002.spec.ts) · [Case data](../../tests/ui/seller/STATS-002/STATS-002.data.json)

**Tags:** @ui, @seller, @screenshots

**Objective:** Exclude cancelled orders and shipping from shop revenue.

## Preconditions

The shop has one active Studio Tee at reference price €45, one paid order for two units and one cancelled order for one unit, all from one buyer. Standard shipping is €5.90 and is not seller revenue.

## Entry point

Entry point: open seller overview

| Steps | Expected result |
| --- | --- |
| 1. Inspect revenue, orders and the bestselling product. | Shop statistics should show revenue €90, one paid order, average €90, one active product, two items sold and one customer. Studio Tee should lead with two units and €90; cancelled sales and shipping must be excluded. The sales chart should contain exactly one non-zero bucket of €90. |
