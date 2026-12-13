# AUTH-004 — Sign out of the buyer account

[Automated test](../../tests/ui/auth/AUTH-004/AUTH-004.spec.ts) · [Case data](../../tests/ui/auth/AUTH-004/AUTH-004.data.json)

**Tags:** @ui, @auth

**Objective:** Sign out of the buyer account.

## Preconditions

A buyer is signed in. The guest bag is empty.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Sign out. | Signing out should display Signed out. and an empty guest bag counter. |
