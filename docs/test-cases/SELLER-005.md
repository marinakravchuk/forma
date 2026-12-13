# SELLER-005 — Cancel a processing order and show refunded payment

[Automated test](../../tests/ui/seller/SELLER-005/SELLER-005.spec.ts) · [Case data](../../tests/ui/seller/SELLER-005/SELLER-005.data.json)

**Tags:** @ui, @seller

**Objective:** Cancel a processing order and show refunded payment.

## Preconditions

The seller has a processing order for two White M Studio Tees. The seller is signed in.

## Entry point

Entry point: open seller orders

| Steps | Expected result |
| --- | --- |
| 1. Cancel the processing order. | The order should immediately change to cancelled.<br>Cancellation should display Order status updated.<br>The cancelled order status control should be disabled. |
| 2. Inspect the cancelled order payment. | Order details should display Payment: Refunded, and Cancelled should be the only status. |
