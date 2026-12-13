# API-ORDER-006 — Prevent cancelling a shipped order

[Automated test](../../tests/api/order/API-ORDER-006/API-ORDER-006.spec.ts) · [Case data](../../tests/api/order/API-ORDER-006/API-ORDER-006.data.json)

**Tags:** @api, @order

**Objective:** Prevent cancelling a shipped order.

## Preconditions

A MONO order has already shipped. The MONO seller is signed in.

| Steps | Expected result |
| --- | --- |
| 1. Attempt to cancel the shipped order. | Cancelling a shipped order should return HTTP 400: This status change is unavailable.<br>The shipped order, payment and stock should remain unchanged. |
