# API-AUTH-005 — Reject invalid credentials without changing identity

[Automated test](../../tests/api/auth/API-AUTH-005/API-AUTH-005.spec.ts) · [Case data](../../tests/api/auth/API-AUTH-005/API-AUTH-005.data.json)

**Tags:** @api, @auth

**Objective:** Reject invalid credentials without changing identity.

## Preconditions

A buyer is signed in. The sign-in attempt uses their email and an incorrect password.

| Steps | Expected result |
| --- | --- |
| 1. Attempt to sign in with an incorrect password. | Incorrect credentials should return HTTP 401: Incorrect email or password.<br>Failed sign-in should preserve the current identity and workspace. |
