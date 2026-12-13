# API-CHECKOUT-005 — Validate checkout request fields

[Automated test](../../tests/api/checkout/API-CHECKOUT-005/API-CHECKOUT-005.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-005/API-CHECKOUT-005.data.json)

**Tags:** @api, @checkout

**Objective:** Validate checkout request fields.

## Preconditions

A buyer has one White M Core Tee in the bag. Valid recipient and address: Alex Example, Calle Demo 12, Madrid, 28001, standard delivery. Missing name, street, city and postcode, unknown delivery, blank name and numeric street inputs are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject missing recipient name. | missing recipient name should return HTTP 400<br>missing recipient name should report: Invalid name.<br>missing recipient name should leave orders, carts and product stock unchanged |
| 2. Reject missing street address. | missing street address should return HTTP 400<br>missing street address should report: Enter the address, city and postcode.<br>missing street address should leave orders, carts and product stock unchanged |
| 3. Reject missing city. | missing city should return HTTP 400<br>missing city should report: Enter the address, city and postcode.<br>missing city should leave orders, carts and product stock unchanged |
| 4. Reject missing postcode. | missing postcode should return HTTP 400<br>missing postcode should report: Enter the address, city and postcode.<br>missing postcode should leave orders, carts and product stock unchanged |
| 5. Reject unknown delivery method. | unknown delivery method should return HTTP 400<br>unknown delivery method should report: Choose a delivery method.<br>unknown delivery method should leave orders, carts and product stock unchanged |
| 6. Reject blank recipient name. | blank recipient name should return HTTP 400<br>blank recipient name should report: Enter the recipient’s name.<br>blank recipient name should leave orders, carts and product stock unchanged |
| 7. Reject numeric street address. | numeric street address should return HTTP 400<br>numeric street address should report: Invalid address.<br>numeric street address should leave orders, carts and product stock unchanged |
