# AUTH-003 — Create a buyer account through the form

[Automated test](../../tests/ui/auth/AUTH-003/AUTH-003.spec.ts) · [Case data](../../tests/ui/auth/AUTH-003/AUTH-003.data.json)

**Tags:** @ui, @auth

**Objective:** Create a buyer account through the form.

## Preconditions

An anonymous visitor uses Alex Example, a unique email and password Coverage2026!.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Register a buyer account. | Registration should show Hello, Alex Example. in both the notification and account greeting. |
