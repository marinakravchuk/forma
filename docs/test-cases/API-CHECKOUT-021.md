# API-CHECKOUT-021 — Reject repeated checkout without creating a duplicate order

[Automated test](../../tests/api/checkout/API-CHECKOUT-021/API-CHECKOUT-021.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-021/API-CHECKOUT-021.data.json)

**Tags:** @api, @checkout

**Objective:** Reject repeated checkout without creating a duplicate order.

## Preconditions

A buyer has one White M Core Tee in the bag. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001. The same checkout input is submitted twice without adding more items.

| Steps | Expected result |
| --- | --- |
| 1. Place the original order successfully. | The initial checkout should return HTTP 201<br>The initial checkout should create exactly one buyer order |
| 2. Repeat checkout and verify there is no duplicate or extra stock change. | Checkout repeated against the cleared cart should return HTTP 400<br>The repeated checkout should explain that the cart is empty<br>Repeated checkout should not create another order or change cart and inventory |
