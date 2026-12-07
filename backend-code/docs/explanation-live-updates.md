# How live updates work

The backend has two channels. HTTP requests read and change data. A WebSocket connection, opened for one event,
tells the client about each change to that event's sessions.

## From HTTP write to push

Each write route in `src/server.js` is wrapped with `wrapHandler` (`src/wrap-handler.js`). The wrapper lets the
route handler run as usual and records the status code and the JSON body it writes. If the status is 2xx, it calls
a callback, and the callback asks the broadcaster to send a message:

- `PUT` sends `sessionCreated` when it answered 201 and `sessionUpdated` when it answered 200. `PATCH` sends
  `sessionUpdated`. Both use the response body, the HAL session, as `session`.
- `DELETE` sends `sessionRemoved` with `eventId`, `sessionId` and the removed session's `href`, because a 204 has
  no body.
- The demo route `POST /demo/random-session/:eventId` answers plain JSON, so its callback wraps the body into the
  HAL session (`sessionResource` in `src/resources.js`) before sending `sessionCreated`.

The route handlers in `src/sessions/route-handlers.js` know nothing about WebSockets. Because the push is built from
the response body, the pushed session always has the same data the HTTP caller got back.

## Scoping per event

When a WebSocket connects, the server reads the `eventId` from the path and stores it on the socket
(`ws.eventId`). `broadcast()` in `src/session-broadcast.js` loops over all open sockets and sends only to those
whose `eventId` equals the session's `eventId`. Unknown events are rejected before the socket opens, so every
open socket belongs to a real event.

## The server does not know who asked

An HTTP request and a WebSocket connection are separate connections, and the backend has no login or client id
that ties them together. So the server cannot leave out the client that made the change. Everyone subscribed to
the event, the requester included, gets the same message.

Unless a client polls `GET /api/sessions/:eventId`, the push is the only way it learns about changes that other
clients make. The demo route `POST /demo/random-session/:eventId` exists to produce such a change on demand.

## One shared copy of the data

All sessions live in one in-memory object (`src/fake-data/sessions.js`), shared by every request. Each write
changes that object directly.

Without precautions the last write wins. If two clients each send a `PATCH` built from the same old `attendees`
list, the request the server handles last overwrites the other one's change, and each sends its own push.

The API offers a precaution: every session has an `ETag`. A client that sends `If-Match` with the `ETag` it last saw
gets 412 instead of overwriting a change it hasn't seen. It can then `GET` the session again and retry. `If-Match`
is optional, so a client that leaves it out still gets the last-write-wins behaviour. The example app does.

The seeded attendees are drawn at random when the server starts, so the starting lists differ from run to run.
