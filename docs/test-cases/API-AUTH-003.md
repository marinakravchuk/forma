# API-AUTH-003 — Validate registration fields

[Automated test](../../tests/api/auth/API-AUTH-003/API-AUTH-003.spec.ts) · [Case data](../../tests/api/auth/API-AUTH-003/API-AUTH-003.data.json)

**Tags:** @api, @auth

**Objective:** Validate registration fields.

## Preconditions

An anonymous visitor has no account. Invalid name, email, password, role and shop-name inputs are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject short name. | short name should return HTTP 400: Enter a name with at least 2 characters.<br>Rejected registration should preserve users, shops and the anonymous identity. |
| 2. Reject invalid email. | invalid email should return HTTP 400: Check your email address.<br>Rejected registration should preserve users, shops and the anonymous identity. |
| 3. Reject short password. | short password should return HTTP 400: Use at least 8 characters for your password.<br>Rejected registration should preserve users, shops and the anonymous identity. |
| 4. Reject invalid role. | invalid role should return HTTP 400: Choose buyer or seller.<br>Rejected registration should preserve users, shops and the anonymous identity. |
| 5. Reject missing shop name. | missing shop name should return HTTP 400: Enter a shop name.<br>Rejected registration should preserve users, shops and the anonymous identity. |
