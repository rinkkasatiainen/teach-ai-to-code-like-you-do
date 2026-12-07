# How to run and test the backend

All commands run in `teach-ai-to-code-like-you-do/backend-code`. You need Node and yarn classic (1.x).
`package.json` does not pin a Node version (no `engines` field). The tests pass on Node 22.15.

## Start the server

```bash
yarn install
yarn start
```

The server prints:

```
cfb-backend listening on http://localhost:3001
WebSocket feed: ws://localhost:3001/ws/sessions/codefreeze-2025
```

To use another port, run `PORT=4000 yarn start`. The example app expects port 3001 (`example-app/index.html`).

To reset all data, stop the server and start it again. The data lives in memory only.

## Run the tests

```bash
yarn test
```

This runs `node --test test/**/*.test.js`: 40 tests in seven files, using `node:test`. To run one file:

```bash
node --test test/server.test.js
```

`test/server.test.js` starts a real server on a free port and talks to it with `fetch` and `WebSocket`. The other
files test single modules. The tests share the in-memory data with each other and clean up the sessions they add.

## Explore the API

Start at the entry point and follow the links:

```bash
curl -s http://localhost:3001/api
```

## Act as another user

Each command below changes data and sends a push to every connected client of that event.

Add a random session (a demo tool, not part of the API):

```bash
curl -X POST http://localhost:3001/demo/random-session/codefreeze-2025
```

Replace the attendee list of a session:

```bash
curl -X PATCH http://localhost:3001/api/sessions/codefreeze-2025/cf25-1 \
  -H 'Content-Type: application/merge-patch+json' \
  -d '{"attendees":[{"initials":"ZZ","name":"Zoe Zed"}]}'
```

Edit only if nobody else changed the session since you read it (412 otherwise):

```bash
ETAG=$(curl -s -o /dev/null -D - http://localhost:3001/api/sessions/codefreeze-2025/cf25-1 | awk -F': ' 'tolower($1)=="etag" {print $2}' | tr -d '\r')
curl -i -X PATCH http://localhost:3001/api/sessions/codefreeze-2025/cf25-1 \
  -H 'Content-Type: application/merge-patch+json' -H "If-Match: $ETAG" \
  -d '{"room":"Lounge"}'
```

Remove a session:

```bash
curl -X DELETE http://localhost:3001/api/sessions/codefreeze-2025/cf25-3
```

## Watch the pushes

Node 22.4 and later have a built-in `WebSocket`, so this prints every message for one event:

```bash
node -e "const ws = new WebSocket('ws://localhost:3001/ws/sessions/codefreeze-2025'); ws.onmessage = (e) => console.log(e.data)"
```

Leave it running in its own terminal and run the `curl` commands above in another.
