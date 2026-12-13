# API-CHECKOUT-023 — Validate cart quantity values

[Automated test](../../tests/api/checkout/API-CHECKOUT-023/API-CHECKOUT-023.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-023/API-CHECKOUT-023.data.json)

**Tags:** @api, @checkout

**Objective:** Validate cart quantity values.

## Preconditions

A buyer has one White M Core Tee in the bag. Additional cart quantities are fractional, zero, negative and a string, checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject fractional quantity. | fractional quantity should return HTTP 400<br>fractional quantity should report: Invalid quantity.<br>fractional quantity should leave orders, carts and product stock unchanged |
| 2. Reject zero quantity. | zero quantity should return HTTP 400<br>zero quantity should report: Enter a whole number.<br>zero quantity should leave orders, carts and product stock unchanged |
| 3. Reject negative quantity. | negative quantity should return HTTP 400<br>negative quantity should report: Enter a whole number.<br>negative quantity should leave orders, carts and product stock unchanged |
| 4. Reject string quantity. | string quantity should return HTTP 400<br>string quantity should report: Invalid quantity.<br>string quantity should leave orders, carts and product stock unchanged |
