# E2E-AUTH-002 — Correct registration fields and sign back into the new account

[Automated test](../../tests/e2e/auth/E2E-AUTH-002/E2E-AUTH-002.spec.ts) · [Case data](../../tests/e2e/auth/E2E-AUTH-002/E2E-AUTH-002.data.json)

**Tags:** @e2e, @auth, @screenshots

**Objective:** Correct registration fields and sign back into the new account.

## Preconditions

A guest has no account using the selected new email. Registration name: Alex Validation; valid password: Registration2026!. Invalid values: one-character name A, email alex.example.test and password short.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Open registration and submit the empty form. | The empty name should receive validation focus.<br>Registration should require the buyer name.<br>The browser should provide a name-required validation message.<br>Submitting an empty registration should not open a buyer account. |
| 2. Submit a one-character name. | The one-character name should receive validation focus.<br>The name should be rejected for containing fewer than two characters.<br>The browser should provide a name-length validation message. |
| 3. Correct the name. | Correcting the name should clear its validation message. |
| 4. Submit a malformed email and a short password. | The malformed email should receive validation focus.<br>Registration should reject the malformed email.<br>The browser should provide an email-format validation message.<br>The form should retain Alex Validation while correcting the email. |
| 5. Correct the email address. | Correcting the email should clear its validation message. |
| 6. Submit the form with the short password. | The short password should receive validation focus.<br>Registration should reject a password shorter than eight characters.<br>The browser should provide a password-length validation message.<br>The form should retain the corrected unused email.<br>A short password should not create an authenticated account. |
| 7. Correct the password. | Correcting the password should clear its validation message. |
| 8. Submit the corrected buyer registration. | Registration should open the account with Hello, Alex Validation.<br>Registration should display the notification Hello, Alex Validation.<br>Successful registration should close the validation form. |
| 9. Sign out of the newly created account. | Signing out should display Signed out.<br>The header should offer Sign in to your account after logout. |
| 10. Sign back in with the corrected registration credentials. | The newly registered credentials should reopen the account for Alex Validation.<br>Signing back in should display Hello, Alex Validation.<br>The completed registration and new sign-in should leave no authentication error. |
