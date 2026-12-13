# E2E-ACCOUNT-001 — Keep a private order hidden across account switches and direct navigation

[Automated test](../../tests/e2e/journeys/E2E-ACCOUNT-001/E2E-ACCOUNT-001.spec.ts) · [Case data](../../tests/e2e/journeys/E2E-ACCOUNT-001/E2E-ACCOUNT-001.data.json)

**Tags:** @e2e, @auth, @order

**Objective:** Keep a private order hidden across account switches and direct navigation.

## Preconditions

Alex Owner is signed in and owns one standard-delivery order for one Core Tee (White, M). Delivery is addressed to Private Recipient, Calle Private 27, Madrid, 28002. Blair Viewer is a different buyer with no orders. Their passwords are Owner2026! and Viewer2026!, respectively. The owner order link is known. Catalog reference price: €32.00; delivery: €5.90.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Find the prepared order in the owner history. | The owner history should contain the prepared order number. |
| 2. Open the order as its owner. | The owner should be allowed to open the prepared order.<br>The owner should see Calle Private 27 and Madrid, 28002. |
| 3. Sign out of the owner account. | Signing out should display Signed out.<br>The header should return to Sign in to your account. |
| 4. Sign in as a different buyer and inspect their history. | The account should welcome Blair Viewer.<br>The second buyer should see No orders yet.<br>The owner order should not leak into the second buyer history. |
| 5. Attempt to open the owner order by its direct URL. | A different authenticated buyer should see Order unavailable.<br>The denied page should still identify the authenticated buyer Blair Viewer.<br>The denied page should not render the private order number.<br>The denied page should not render private purchased items.<br>The denied page should not render the private delivery address.<br>The denied page should not offer the private confirmation download. |
| 6. Sign out of the second buyer account. | The header should offer Sign in to your account after Blair signs out. |
| 7. Return to the owner account and inspect its history. | Signing back in should welcome Alex Owner.<br>The owner should still have exactly one order after the denied access attempt.<br>The original order should remain in the owner history. |
| 8. Reopen the original order as its owner. | The original order should remain accessible to its owner. |
| 9. Compare the original purchase and delivery details. | The owner should see the prepared order number, 1 Core Tee (M, White) at €32, total €37.90, and delivery to Private Recipient, Calle Private 27, Madrid, 28002. |
