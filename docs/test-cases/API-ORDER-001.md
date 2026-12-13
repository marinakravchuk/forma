# API-ORDER-001 — Advance an order through fulfilment

[Automated test](../../tests/api/order/API-ORDER-001/API-ORDER-001.spec.ts) · [Case data](../../tests/api/order/API-ORDER-001/API-ORDER-001.data.json)

**Tags:** @api, @order

**Objective:** Advance an order through fulfilment.

## Preconditions

A buyer has a new paid standard-delivery order for one White M Core Tee. Its seller MONO is signed in.

| Steps | Expected result |
| --- | --- |
| 1. Set order status to processing. | The order should become processing, remain paid and have zero refund, with HTTP 200. |
| 2. Set order status to shipped. | The order should become shipped, remain paid and have zero refund, with HTTP 200. |
| 3. Set order status to delivered. | The order should become delivered, remain paid and have zero refund, with HTTP 200. |
