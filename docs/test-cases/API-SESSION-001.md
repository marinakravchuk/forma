# API-SESSION-001 — Isolate and remove a buyer session

[Automated test](../../tests/api/session/API-SESSION-001/API-SESSION-001.spec.ts) · [Case data](../../tests/api/session/API-SESSION-001/API-SESSION-001.data.json)

**Tags:** @api

**Objective:** Isolate and remove a buyer session.

## Preconditions

Two separate anonymous sessions exist. Buyer details: API Buyer, a unique email and password FormaSession2026!. Product: one White M Core Tee. Incorrect password: wrong-password.

| Steps | Expected result |
| --- | --- |
| 1. Register a buyer and verify authentication without exposed credentials. | Registration should return the expected creation status<br>Registration should authenticate the new buyer in the same session<br>The registered buyer should have the submitted email<br>The API snapshot should not expose password hashes or salts |
| 2. Add a cart item and verify another session remains isolated. | Adding a valid cart item should return the expected status<br>The first buyer should have one cart line<br>The second session should remain anonymous<br>The second session should not contain the first buyer<br>The second session should have an empty cart |
| 3. Sign out of the buyer account. | Signing out should return the expected status |
| 4. Request orders while signed out. | Signed-out sessions should not access buyer orders |
| 5. Try signing in with an incorrect password. | Incorrect credentials should return HTTP 401<br>Failed login should leave the session anonymous |
| 6. Sign in with valid credentials and inspect the saved cart. | Valid credentials should return the expected login status<br>Valid credentials should restore the registered buyer<br>Signing back in should preserve the buyer cart |
| 7. Delete the buyer session and verify its data and authentication are removed. | The deleted session cookie should no longer authorize order access<br>A fresh session should be anonymous<br>A fresh session should not retain the removed buyer<br>A fresh session should not retain the removed cart |
