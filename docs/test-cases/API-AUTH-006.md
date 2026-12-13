# API-AUTH-006 — Merge guest data when signing in

[Automated test](../../tests/api/auth/API-AUTH-006/API-AUTH-006.spec.ts) · [Case data](../../tests/api/auth/API-AUTH-006/API-AUTH-006.data.json)

**Tags:** @api, @auth

**Objective:** Merge guest data when signing in.

## Preconditions

A buyer owns one White M Core Tee. The guest bag contains two more of the same variant and Core Tee is saved to favourites.

| Steps | Expected result |
| --- | --- |
| 1. Sign in and merge the guest bag and favourites. | Sign-in should merge three White M Core Tees and one p2 favourite into the buyer account.<br>The merged bag should contain exactly one line. |
| 2. Sign out and inspect the guest bag. | The guest bag should be empty after its contents were merged. |
