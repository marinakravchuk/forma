# E2E-AUTH-001 — Recover from invalid sign-in attempts and end the session

[Automated test](../../tests/e2e/auth/E2E-AUTH-001/E2E-AUTH-001.spec.ts) · [Case data](../../tests/e2e/auth/E2E-AUTH-001/E2E-AUTH-001.data.json)

**Tags:** @e2e, @auth

**Objective:** Recover from invalid sign-in attempts and end the session.

## Preconditions

A signed-out buyer account belongs to Alex Recovery and has password Recovery2026!. Invalid email: alex.example.test. Incorrect password: Incorrect2026!.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Open sign-in and submit the empty form. | The empty email field should receive validation focus.<br>Email should be rejected as a required field.<br>Password should be rejected as a required field.<br>The browser should provide an email-required validation message.<br>The empty form should not authenticate the buyer. |
| 2. Submit an email without the at sign. | The malformed email should receive validation focus.<br>The email should be rejected because its format is invalid.<br>The browser should provide an email-format validation message. |
| 3. Correct the email address. | Correcting the email should clear its native validation message. |
| 4. Submit the form without a password. | The empty password should receive validation focus.<br>The browser should provide a password-required validation message.<br>The form should retain the corrected registered email. |
| 5. Submit the registered email with an incorrect password. | The form should display Incorrect email or password.<br>The server rejection should preserve the registered email.<br>The form should allow another sign-in attempt after rejection.<br>An incorrect password should not authenticate the buyer. |
| 6. Correct the password and sign in successfully. | Signing in should display Hello, Alex Recovery. in the notification and account greeting.<br>The incorrect-password error should be absent after successful sign-in.<br>Successful sign-in should close the authentication dialog. |
| 7. Sign out and return to the guest state. | Signing out should display Signed out.<br>The header should offer Sign in to your account after logout. |
