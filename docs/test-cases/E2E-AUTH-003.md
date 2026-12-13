# E2E-AUTH-003 — Recover from duplicate registration and access the existing seller shop

[Automated test](../../tests/e2e/auth/E2E-AUTH-003/E2E-AUTH-003.spec.ts) · [Case data](../../tests/e2e/auth/E2E-AUTH-003/E2E-AUTH-003.data.json)

**Tags:** @e2e, @auth, @seller

**Objective:** Recover from duplicate registration and access the existing seller shop.

## Preconditions

A signed-out seller account belongs to Jordan Seller, owns Original Studio in Barcelona and has password ExistingSeller2026!. Attempted duplicate registration: Alex Seller, the existing email, password NewSeller2026!, Second Studio, Madrid.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Attempt seller registration with an existing email. | Registration should display An account with this email already exists. Try signing in. |
| 2. Inspect the rejected registration form and dashboard access. | The rejected registration should retain Alex Seller, the existing email, Second Studio and Madrid.<br>Duplicate registration should not open a seller dashboard. |
| 3. Switch to sign-in and clear the registration error. | The form should offer Sign in to your account.<br>Switching to sign-in should remove the duplicate-email error.<br>The sign-in form should not contain a shop-name field. |
| 4. Inspect the sign-in fields after switching modes. | Switching modes should start with empty email and password fields. |
| 5. Try to sign in with the rejected registration password. | The rejected registration password should produce Incorrect email or password.<br>Sign-in rejection should preserve the existing seller email.<br>The seller should be able to correct the sign-in credentials.<br>The rejected registration password should not grant seller access. |
| 6. Use the original password and open the existing shop. | Correct credentials should open Shop overview.<br>Signing in should welcome the existing seller Jordan Seller.<br>The authentication error should be absent after successful seller sign-in. |
| 7. Check the original shop name and location. | Successful sign-in should open Shop overview for the existing shop Original Studio in Barcelona, preserving its identity rather than the rejected registration values. |
