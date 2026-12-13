# AUTH-002 — Display an incorrect-password error

[Automated test](../../tests/ui/auth/AUTH-002/AUTH-002.spec.ts) · [Case data](../../tests/ui/auth/AUTH-002/AUTH-002.data.json)

**Tags:** @ui, @auth

**Objective:** Display an incorrect-password error.

## Preconditions

Alex Example has a buyer account. The visitor is signed out and uses an incorrect password.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Submit the buyer email with an incorrect password. | The sign-in form should display Incorrect email or password. |
