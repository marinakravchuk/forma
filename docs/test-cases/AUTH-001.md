# AUTH-001 — Sign in to an existing buyer account

[Automated test](../../tests/ui/auth/AUTH-001/AUTH-001.spec.ts) · [Case data](../../tests/ui/auth/AUTH-001/AUTH-001.data.json)

**Tags:** @ui, @auth

**Objective:** Sign in to an existing buyer account.

## Preconditions

Alex Example has a buyer account with password Coverage2026! and a unique email. The visitor is signed out.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Sign in with the buyer credentials. | The notification and account greeting should both read Hello, Alex Example. |
