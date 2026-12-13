# API-CHECKOUT-003 — Clear the buyer cart after successful checkout

[Automated test](../../tests/api/checkout/API-CHECKOUT-003/API-CHECKOUT-003.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-003/API-CHECKOUT-003.data.json)

**Tags:** @api, @checkout

**Objective:** Clear the buyer cart after successful checkout.

## Preconditions

A buyer is signed in with one White M Core Tee in the bag. Recipient: Alex Example. Standard-delivery address: Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Complete checkout. | Checkout should succeed before the cart is cleared |
| 2. Read the buyer cart after checkout. | Retrieving the cart after checkout should return HTTP 200<br>Successful checkout should remove all purchased cart lines |
