# DOWNLOAD-003 — Download a refunded order confirmation

[Automated test](../../tests/ui/order/DOWNLOAD-003/DOWNLOAD-003.spec.ts) · [Case data](../../tests/ui/order/DOWNLOAD-003/DOWNLOAD-003.data.json)

**Tags:** @ui, @order

**Objective:** Download a refunded order confirmation.

## Preconditions

A signed-in buyer has a cancelled and fully refunded order for one White M Core Tee at reference price €32. Standard delivery is €5.90. Recipient: Alex Example, Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open order details

| Steps | Expected result |
| --- | --- |
| 1. Download the order confirmation. | Downloading should display Your order confirmation is ready to download.<br>The confirmation download should complete without error.<br>The TXT confirmation filename should equal FORMA- followed by the prepared order number and .txt.<br>The complete TXT confirmation content should use the prepared order number/date and buyer email, identify Buyer as Alex Example, show one White M Core Tee at €32, delivery €5.90, original total €37.90, refund €37.90, remaining total €0, recipient Alex Example and status Cancelled. |
