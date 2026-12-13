# SELLER-004 — Process, ship and deliver an order through the dashboard

[Automated test](../../tests/ui/seller/SELLER-004/SELLER-004.spec.ts) · [Case data](../../tests/ui/seller/SELLER-004/SELLER-004.data.json)

**Tags:** @ui, @seller, @screenshots

**Objective:** Process, ship and deliver an order through the dashboard.

## Preconditions

A seller owns Studio Tee and has a new order for two White M units. The seller is signed in.

## Entry point

Entry point: open seller orders

| Steps | Expected result |
| --- | --- |
| 1. Process the new order. | The selected order status should be processing. |
| 2. Check the notification and available statuses after processing. | The order should become Processing, allow Processing/Shipped/Cancelled, and display Order status updated. |
| 3. Ship the processed order. | The selected order status should be shipped. |
| 4. Check the notification and available statuses after shipping. | The order should become Shipped, allow only Shipped/Delivered, and display Order status updated. |
| 5. Mark the shipped order as delivered. | The selected order status should be delivered. |
| 6. Check the notification and available statuses after delivery. | The order should become Delivered, retain only Delivered, and display Order status updated.<br>The delivered order status control should be disabled. |
