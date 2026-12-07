# HTTP API reference

Base URL: `http://localhost:3001` (set another port with `PORT`). Routes are registered in `src/server.js`; every
URL the API hands out is built in `src/resources.js`. Known event ids: `codefreeze-2025` and `devdays-2025`
(`src/fake-data/schedules.js`).

## Start here

`GET /api` is the entry point. It lists the events, and each event links to its `schedule`, its `sessions` and its
`live-updates` WebSocket. A client needs no other URL: it follows `_links`.

## Media types

| Direction | Media type |
|---|---|
| Responses from `/api` | `application/hal+json` (plain JSON with `_links` and `_embedded`) |
| Error responses | `application/problem+json` (RFC 9457) |
| `PUT` body | `application/json`, otherwise 415 |
| `PATCH` body | `application/merge-patch+json` (RFC 7396), otherwise 415 |

## Session resource

```json
{
  "id": "cf25-1",
  "eventId": "codefreeze-2025",
  "title": "Opening Keynote!",
  "day": "Wednesday",
  "room": "Main Hall",
  "tags": [{ "label": "Keynote", "color": "blue" }],
  "attendees": [{ "initials": "AK", "name": "Alice Kent" }],
  "sessionFormat": "Keynote",
  "_links": {
    "self": { "href": "/api/sessions/codefreeze-2025/cf25-1" },
    "collection": { "href": "/api/sessions/codefreeze-2025" },
    "schedule": { "href": "/api/schedule/codefreeze-2025" }
  }
}
```

`_links` belongs to the server. A `_links` field in a `PUT` or `PATCH` body is dropped. `sessionFormat` is present
only on the seeded `codefreeze-2025` sessions. Apart from the checks below, the server stores whatever fields it gets.

## Routes

| Method and path | Success | Response body |
|---|---|---|
| `GET /api` | 200 | events, each with `schedule`, `sessions`, `live-updates` links |
| `GET /api/schedule/:eventId` | 200 | `{ eventId, name, location, date }` + links to `sessions`, `live-updates` |
| `GET /api/sessions/:eventId` | 200 | `_embedded.sessions`: the sessions; links to `schedule`, `live-updates` |
| `GET /api/sessions/:eventId/:sessionId` | 200 | the session |
| `PUT /api/sessions/:eventId/:sessionId` | 201 new, 200 replaced | the stored session; 201 also sends `Location` |
| `PATCH /api/sessions/:eventId/:sessionId` | 200 | the updated session |
| `DELETE /api/sessions/:eventId/:sessionId` | 204 | empty |

`HEAD` works wherever `GET` does. `OPTIONS` on a known path returns 204 with `Allow` (and `Accept-Patch` where
`PATCH` is allowed); on an unknown path it returns 404. Every successful write also sends a WebSocket push. See
`reference-websocket.md`.

### PUT: create or replace

- `title` and `day` are required. Without them the response is 400.
- `room` defaults to `"TBD"`. `tags` and `attendees` default to `[]` when they are not arrays.
- `id` and `eventId` always come from the URL, whatever the body says.
- If the session exists, the new object replaces it completely. Fields missing from the body are gone.

### PATCH: JSON Merge Patch

- The body is applied as RFC 7396 merge patch: a field with a value sets it, a field with `null` removes it, nested
  objects merge, arrays replace whole.
- `id` and `eventId` always stay as they were. `tags` and `attendees` must still be arrays afterwards, otherwise 400.

## Caching and concurrent edits

- Every `GET` response carries an `ETag` and `Cache-Control: no-cache`. A `GET` with a matching `If-None-Match`
  returns 304 with no body.
- `PUT`, `PATCH` and `DELETE` honour `If-Match`. If it doesn't match the session's current `ETag`, the response is
  412 and nothing changes. `If-Match` is optional: without it the last write wins.

## Errors

Error bodies are problem details: `{ "type": "about:blank", "title": "Not Found", "status": 404, "detail": "…" }`.

| Status | When |
|---|---|
| 400 | Malformed URL, body is not valid JSON, `PUT` lacks `title` or `day`, merge patch is not an object |
| 404 | Unknown `eventId` or `sessionId`, or no route matches the path |
| 405 | The path exists but not with this method. `Allow` lists the methods that work |
| 412 | `If-Match` does not match the current representation |
| 415 | Wrong `Content-Type` for `PUT` or `PATCH` (`Accept-Patch` tells which one `PATCH` wants) |
| 500 | A bug in the server. The detail does not leak the internal error |

No push is sent for a request that fails.

## Demo tools (not part of the API)

`POST /demo/random-session/:eventId` adds a session with a random UUID and random `title`, `room`, tag and
attendees (`src/lib/generate-random-session.js`), to simulate another user. It answers 201 with plain JSON and a
`Location` pointing to the new session in `/api`. Nothing in `/api` links to it.

## Request details

- Every response carries `Access-Control-Allow-Origin: *` and exposes `Location`, `ETag`, `Allow` and `Accept-Patch`
  to browser scripts.
- There is no authentication and no notion of a current user.
- Data lives in memory (`src/fake-data/sessions.js`). A restart resets it, and the seeded attendees are picked at
  random on each start.
