# API-HTTP-002 — Reject a request exceeding the body-size limit

[Automated test](../../tests/api/http/API-HTTP-002/API-HTTP-002.spec.ts) · [Case data](../../tests/api/http/API-HTTP-002/API-HTTP-002.data.json)

**Tags:** @api, @http

**Objective:** Reject a request exceeding the body-size limit.

## Preconditions

A buyer is signed in. The request body contains 65537 bytes, exceeding the 64 KiB limit.

| Steps | Expected result |
| --- | --- |
| 1. Submit a checkout body larger than 64 KiB. | An oversized checkout body should return HTTP 413: Request body is too large.<br>An oversized body should leave the workspace unchanged. |
