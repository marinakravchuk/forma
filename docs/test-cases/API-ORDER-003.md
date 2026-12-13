# API-ORDER-003 — Reject skipped and unknown order statuses

[Automated test](../../tests/api/order/API-ORDER-003/API-ORDER-003.spec.ts) · [Case data](../../tests/api/order/API-ORDER-003/API-ORDER-003.data.json)

**Tags:** @api, @order

**Objective:** Reject skipped and unknown order statuses.

## Preconditions

MONO has a new paid order. Direct delivery and an unknown status are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject status delivered. | Status delivered should return HTTP 400: This status change is unavailable.<br>Rejected transitions should preserve order status, payment and stock. |
| 2. Reject status unknown. | Status unknown should return HTTP 400: Invalid order status.<br>Rejected transitions should preserve order status, payment and stock. |
