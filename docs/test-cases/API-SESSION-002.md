# API-SESSION-002 — Restore the demo workspace seed data

[Automated test](../../tests/api/session/API-SESSION-002/API-SESSION-002.spec.ts) · [Case data](../../tests/api/session/API-SESSION-002/API-SESSION-002.data.json)

**Tags:** @api, @session

**Objective:** Restore the demo workspace seed data.

## Preconditions

A temporary buyer is signed in and has one White M Core Tee in the bag.

| Steps | Expected result |
| --- | --- |
| 1. Reset the demo workspace. | Reset should return HTTP 200, sign out, empty the bag and restore six seed users and sixteen products.<br>The temporary buyer should no longer exist after reset. |
