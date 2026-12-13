# API-AUTH-001 — Register a buyer account

[Automated test](../../tests/api/auth/API-AUTH-001/API-AUTH-001.spec.ts) · [Case data](../../tests/api/auth/API-AUTH-001/API-AUTH-001.data.json)

**Tags:** @api, @auth

**Objective:** Register a buyer account.

## Preconditions

An anonymous visitor has a unique email and password Coverage2026!. Registration name is Alex Example; role is buyer.

| Steps | Expected result |
| --- | --- |
| 1. Register the buyer account. | Registration should return HTTP 201 with Alex Example, the requested role and isDemo false.<br>The account email should be trimmed and lower case.<br>The newly registered account should be signed in.<br>Public user data should not expose a password, password hash or salt. |
