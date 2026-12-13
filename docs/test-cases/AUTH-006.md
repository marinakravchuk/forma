# AUTH-006 — Show duplicate-email feedback in seller registration

[Automated test](../../tests/ui/auth/AUTH-006/AUTH-006.spec.ts) · [Case data](../../tests/ui/auth/AUTH-006/AUTH-006.data.json)

**Tags:** @ui, @auth

**Objective:** Show duplicate-email feedback in seller registration.

## Preconditions

A seller account already uses the submitted email. The visitor is signed out and submits Alex Seller, Atlas Studio, Madrid and password Coverage2026!.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Submit seller registration with an existing email. | Registration should display An account with this email already exists. Try signing in.<br>The rejected form should retain the entered shop name Atlas Studio. |
