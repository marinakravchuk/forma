# API-AUTH-004 — Reject a duplicate email ignoring case

[Automated test](../../tests/api/auth/API-AUTH-004/API-AUTH-004.spec.ts) · [Case data](../../tests/api/auth/API-AUTH-004/API-AUTH-004.data.json)

**Tags:** @api, @auth

**Objective:** Reject a duplicate email ignoring case.

## Preconditions

A buyer account already exists. The registration input uses the same email in uppercase.

| Steps | Expected result |
| --- | --- |
| 1. Register an email already owned by another account. | Duplicate registration should return HTTP 400: An account with this email already exists. Try signing in.<br>Duplicate registration should leave the entire workspace unchanged. |
