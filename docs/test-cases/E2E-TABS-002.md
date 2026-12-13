# E2E-TABS-002 — Revoke stale checkout authorization across tabs and recover after sign-in

[Automated test](../../tests/e2e/multitab/E2E-TABS-002/E2E-TABS-002.spec.ts) · [Case data](../../tests/e2e/multitab/E2E-TABS-002/E2E-TABS-002.data.json)

**Tags:** @e2e, @multitab, @auth, @checkout

**Objective:** Revoke stale checkout authorization across tabs and recover after sign-in.

## Preconditions

Tabs A and B share the same signed-in buyer session. The buyer has no orders and has two Core Tee units (White, M) in their bag. Catalog reference price: €32.00 per unit. Standard delivery costs €5.90 below a €120 subtotal. Checkout details: Alex Example, Calle Demo 12, Madrid, 28001. The account belongs to Alex Tabs; the sign-in password is TabsRecovery2026!.

## Entry point

Entry point: open checkout in tab A and account in tab B

| Steps | Expected result |
| --- | --- |
| 1. Fill checkout in tab A before the session changes. | Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90".<br>Tab B should identify the same buyer Alex Tabs. |
| 2. Sign out in tab B. | Tab B should display Signed out.<br>Tab B should offer Sign in to your account. |
| 3. Attempt to submit the old checkout in tab A. | Tab A should reject the signed-out session with Sign in to continue.<br>The signed-out submission should not display order confirmation. |
| 4. Inspect the preserved checkout details in tab A. | Checkout should show Alex Example, the registered buyer email, Calle Demo 12, Madrid, 28001 and submit text "Place order for €69.90". |
| 5. Sign back in through tab B and inspect the preserved bag. | Signing back in should welcome Alex Tabs.<br>The rejected signed-out checkout should leave the buyer with No orders yet.<br>No order should have been created by the unauthorized stale submission.<br>Signing back in should restore the original two-unit bag. |
| 6. Purchase the preserved bag through tab B. | The purchase should display a confirmation notification with an FM order number.<br>The completed purchase should display Order confirmed.<br>The created order should have an FM number followed by digits. |
| 7. Verify the recovered purchase details in tab B. | The order should contain 2 White M Core Tee at €32 each, total €69.90, delivery to Alex Example at Calle Demo 12, Madrid, 28001, and an empty bag. |
| 8. Open order history in tab B and count purchases. | Order history should contain exactly one completed purchase. |
| 9. Match the history entry to the confirmed purchase. | The single history card should reference the confirmed order number, show 2 pcs., total €69.90, and status New. |
