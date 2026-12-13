# API-CHECKOUT-015 — Calculate standard delivery across the free-shipping threshold

[Automated test](../../tests/api/checkout/API-CHECKOUT-015/API-CHECKOUT-015.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-015/API-CHECKOUT-015.data.json)

**Tags:** @api, @checkout

**Objective:** Calculate standard delivery across the free-shipping threshold.

## Preconditions

Each independent buyer has one White M Checkout Test Tee. The three unit prices are 11999, 12000 and 12001 cents. Standard delivery costs 590 cents below 12000 and is free from 12000. Recipient: Alex Example; address: Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Verify delivery below the threshold. | Checkout below the threshold should return HTTP 201<br>Checkout below the threshold should have the expected subtotal, delivery charge and total |
| 2. Verify delivery at the threshold. | Checkout at the threshold should return HTTP 201<br>Checkout at the threshold should have the expected subtotal, delivery charge and total |
| 3. Verify delivery above the threshold. | Checkout above the threshold should return HTTP 201<br>Checkout above the threshold should have the expected subtotal, delivery charge and total |
