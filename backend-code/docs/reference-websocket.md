# WebSocket reference

The WebSocket shares the HTTP port. The code is in `src/session-broadcast.js` and the `upgrade` handler in
`src/server.js`.

## Connecting

```
ws://localhost:3001/ws/sessions/:eventId
```

- Find the URL by following the `live-updates` link of an event, its schedule or its sessions collection
  (`GET /api`).
- One connection subscribes to exactly one event, the `eventId` in the path.
- The path must be `/ws/sessions/` followed by a single segment. The query string is ignored.
- If the `eventId` is not a known event, the server destroys the socket during the upgrade. The client gets a
  connection error, not an HTTP status or a close code.
- The server sends nothing when a client connects. Current data comes from the `sessions` link.
- Messages that clients send are ignored.
- The server sends no heartbeat pings. When it stops, every open connection closes.

## Messages from the server

Each message is one JSON text frame with a `type` field. `session` is the same HAL representation that
`GET` on the session returns, `_links` included. The `href` values are paths on the HTTP origin, not on `ws://`.

### `sessionCreated`

```json
{ "type": "sessionCreated", "session": { "id": "cf25-9", "eventId": "codefreeze-2025", "...": "...",
  "_links": { "self": { "href": "/api/sessions/codefreeze-2025/cf25-9" } } } }
```

### `sessionUpdated`

Same shape as `sessionCreated`, for a session that already existed.

### `sessionRemoved`

```json
{ "type": "sessionRemoved", "eventId": "codefreeze-2025", "sessionId": "cf25-3",
  "href": "/api/sessions/codefreeze-2025/cf25-3" }
```

## Which request sends which message

| Request (2xx only) | Message |
|---|---|
| `PUT /api/sessions/:eventId/:sessionId` that creates (201) | `sessionCreated` |
| `PUT /api/sessions/:eventId/:sessionId` that replaces (200) | `sessionUpdated` |
| `PATCH /api/sessions/:eventId/:sessionId` | `sessionUpdated` |
| `DELETE /api/sessions/:eventId/:sessionId` | `sessionRemoved` |
| `POST /demo/random-session/:eventId` (demo tool) | `sessionCreated` |

## Delivery rules

- A message goes to every open connection subscribed to the session's `eventId`. Connections for other events get
  nothing (`test/server.test.js`, "broadcast is scoped to WebSocket eventId subscription").
- The client that made the HTTP request also gets the message if it has a connection open for that event.
- A failed request (4xx, 5xx) sends no message.
- The server writes the HTTP response first and then sends the message. The two travel on separate connections, so
  the order in which a client receives them is not guaranteed.
