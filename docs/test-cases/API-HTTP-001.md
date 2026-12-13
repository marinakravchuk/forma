# API-HTTP-001 — Reject invalid checkout body formats

[Automated test](../../tests/api/http/API-HTTP-001/API-HTTP-001.spec.ts) · [Case data](../../tests/api/http/API-HTTP-001/API-HTTP-001.data.json)

**Tags:** @api, @http

**Objective:** Reject invalid checkout body formats.

## Preconditions

A buyer is signed in. Unsupported JSON shapes, content type and origin are checked independently.

| Steps | Expected result |
| --- | --- |
| 1. Reject array body. | array body should return HTTP 400: Expected a JSON object.<br>Rejected transport input should leave the workspace unchanged. |
| 2. Reject null body. | null body should return HTTP 400: Expected a JSON object.<br>Rejected transport input should leave the workspace unchanged. |
| 3. Reject plain text content type. | plain text content type should return HTTP 415: Use application/json.<br>Rejected transport input should leave the workspace unchanged. |
| 4. Reject foreign origin. | foreign origin should return HTTP 403: Cross-origin API requests are not allowed.<br>Rejected transport input should leave the workspace unchanged. |
