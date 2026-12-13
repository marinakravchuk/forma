# API-ORDER-004 — Reject another seller’s order update

[Automated test](../../tests/api/order/API-ORDER-004/API-ORDER-004.spec.ts) · [Case data](../../tests/api/order/API-ORDER-004/API-ORDER-004.data.json)

**Tags:** @api, @order

**Objective:** Reject another seller’s order update.

## Preconditions

A new order contains only MONO products. A STUDIO 04 seller is signed in.

| Steps | Expected result |
| --- | --- |
| 1. Attempt to process another shop’s order. | Updating another shop’s order should return HTTP 400: Order not found in your shop.<br>The rejected order update should leave the workspace unchanged. |
