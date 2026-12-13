# API-AUTH-002 — Register a seller account

[Automated test](../../tests/api/auth/API-AUTH-002/API-AUTH-002.spec.ts) · [Case data](../../tests/api/auth/API-AUTH-002/API-AUTH-002.data.json)

**Tags:** @api, @auth

**Objective:** Register a seller account.

## Preconditions

An anonymous visitor has a unique email and password Coverage2026!. Registration name is Alex Example; role is seller.

| Steps | Expected result |
| --- | --- |
| 1. Register the seller account. | Registration should return HTTP 201 with Alex Example, the requested role and isDemo false.<br>The account email should be trimmed and lower case.<br>The newly registered account should be signed in.<br>Public user data should not expose a password, password hash or salt.<br>The seller should own Coverage Studio in Madrid. |
