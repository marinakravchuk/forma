# CHECKOUT-002 — Place a pickup order without an address

[Automated test](../../tests/ui/checkout/CHECKOUT-002/CHECKOUT-002.spec.ts) · [Case data](../../tests/ui/checkout/CHECKOUT-002/CHECKOUT-002.data.json)

**Tags:** @ui, @checkout, @screenshots

**Objective:** Place a pickup order without an address.

## Preconditions

A signed-in buyer has one White M Core Tee at reference price €32 in the bag. Recipient: Alex Example. Pickup is free; no address is required.

## Entry point

Entry point: open checkout

| Steps | Expected result |
| --- | --- |
| 1. Choose pickup and submit the order. | Pickup submission should display Order confirmed. and a notification matching ^Order FM-\d+ confirmed\.$. |
| 2. Check the pickup recipient and total. | The order should show Alex Example, Collection point FORMA and total €32, without a delivery charge. |
