# CodeFreeze Board - backend

A small Node backend (built-in `node:http` + `ws`, no framework) for the [example app](../example-app). It serves
conference schedules and sessions over HTTP and pushes session changes over a WebSocket.
Full documentation is in [`docs/`](docs/): HTTP and WebSocket reference, how to run and test, and how live updates work.

## API (HTTP)

Start at `GET /api` and follow `_links`. Responses are HAL (`application/hal+json`), errors are problem details
(`application/problem+json`).

- `GET /api` - entry point: the events, linked to their schedule, sessions and live feed
- `GET /api/schedule/:eventId` - the schedule of an event
- `GET /api/sessions/:eventId` - all sessions of an event (`_embedded.sessions`)
- `GET /api/sessions/:eventId/:sessionId` - one session
- `PUT /api/sessions/:eventId/:sessionId` - create (201 + `Location`) or replace (200) a session
- `PATCH /api/sessions/:eventId/:sessionId` - update with `application/merge-patch+json`
- `DELETE /api/sessions/:eventId/:sessionId` - remove a session

`GET` returns an `ETag`; writes honour an optional `If-Match` (412 when stale). Known event ids: `codefreeze-2025`,
`devdays-2025`.

## Demo tools (not part of the API)

- `POST /demo/random-session/:eventId` - add a random session (simulates another user adding one)

## WebSocket

- URL: the `live-updates` link, e.g. `ws://localhost:3001/ws/sessions/codefreeze-2025` (same port as HTTP)
- Clients only receive pushes for the `eventId` in their connection URL
- Unknown `eventId` values are rejected at upgrade time
- Messages are JSON. `session` is the HAL session, the same one `GET` returns:

```json
{ "type": "sessionCreated", "session": { "id": "...", "eventId": "...", "title": "...", "_links": { "self": { "href": "..." } } } }
```

```json
{ "type": "sessionUpdated", "session": { "id": "...", "eventId": "...", "title": "...", "_links": { "self": { "href": "..." } } } }
```

```json
{ "type": "sessionRemoved", "eventId": "codefreeze-2025", "sessionId": "cf25-1", "href": "/api/sessions/codefreeze-2025/cf25-1" }
```

Connected clients receive a push after every successful `PUT`, `PATCH`, `DELETE`, or demo random session **for
their subscribed event**.

## Run

```bash
cd teach-ai-to-code-like-you-do/backend-code
yarn install
yarn start
```

Optional port override:

```bash
PORT=4000 yarn start
```

## Test

```bash
yarn test
```

## Try it

To simulate a colleague adding a session (the board updates live):

```bash
curl -X POST http://localhost:3001/demo/random-session/codefreeze-2025
```
