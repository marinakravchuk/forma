# API-CHECKOUT-012 — Decrease only the purchased variant stock

[Automated test](../../tests/api/checkout/API-CHECKOUT-012/API-CHECKOUT-012.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-012/API-CHECKOUT-012.data.json)

**Tags:** @api, @checkout

**Objective:** Decrease only the purchased variant stock.

## Preconditions

A buyer has two White M Core Tees in the bag. The other product variants retain their original stock. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Complete checkout and verify the exact inventory change. | Checkout with available stock should return HTTP 201<br>Only the purchased variant stock should decrease by the purchased quantity |
