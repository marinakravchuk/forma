# DOWNLOAD-002 — Download a pickup order confirmation

[Automated test](../../tests/ui/order/DOWNLOAD-002/DOWNLOAD-002.spec.ts) · [Case data](../../tests/ui/order/DOWNLOAD-002/DOWNLOAD-002.data.json)

**Tags:** @ui, @order

**Objective:** Download a pickup order confirmation.

## Preconditions

A signed-in buyer has a paid order for one White M Core Tee at reference price €32. Pickup is free. Recipient: Alex Example, Calle Demo 12, Madrid, 28001.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Download the order confirmation. | Downloading should display Your order confirmation is ready to download.<br>The confirmation download should complete without error.<br>The TXT confirmation filename should equal FORMA- followed by the prepared order number and .txt.<br>The complete TXT confirmation content should use the prepared order number/date and buyer email, identify Buyer as Alex Example, show one White M Core Tee at €32, delivery €0, original total €32, refund €0, remaining total €32, recipient Alex Example and status New. |
