# Finding your way around the example app

The app in `example-app/` is a conference board built from plain web components with no build step. The backend it
talks to is in `backend-code/`.

## How the code is split

Each `cfb-session-<name>/` folder covers one part of the business, and the code calls these parts capabilities.
Session discovery reads sessions and shows them as cards, session proposal sends adds, edits and removals to the
backend, session lifecycle listens to the WebSocket, and session scheduling loads the schedule. Each one has a
`ui-components/` folder with the custom elements in `src/` and tests in `test/`, and a `contracts/` folder with example
JSON, schemas and builders for the events and HTTP messages it uses.

Two files at the top of `example-app/` connect the pieces. `index.js` creates one HTTP client and passes it to each
capability's module (see `cfb-session-discovery/ui-components/index.js`). Each capability keeps its own endpoints in
`src/backend-api.js`. `index.html` holds the element tree, and the nesting matters: elements talk to each other by
dispatching DOM events that bubble up to a parent, and parents pass data down by setting `data-*` attributes.

## Following one change through the app

Removing a session shows the whole path:

1. The card (`cfb-session-discovery/ui-components/src/cfb-session-card.js`) dispatches a `cfb-session-removed` event.
2. It bubbles up to `<cfb-updates-sessions>` in `cfb-session-proposal/`, which sends `DELETE /api/sessions/...`.
3. The backend (`backend-code/src/server.js`) handles the request and pushes a `sessionRemoved` message over the
   WebSocket to everyone viewing that conference.
4. `<cfb-live-session-updates>` in `cfb-session-lifecycle/` turns the message into a DOM event.
5. `<cfb-session-store-updates>` in `cfb-session-discovery/` updates the browser's IndexedDB copy of the sessions and
   dispatches `cfb-sessions-loaded`.
6. `<cfb-board-orchestrator>` sets `data-latest-updated-at` on `<cfb-schedule>`, which reads all sessions from
   IndexedDB again and redraws the cards.

The browser never removes the card itself. It changes when the server's push comes back.

## Tests

Run `yarn test` in `example-app/`, or in one package folder to test only that package. Most tests mount a single
element, send it an attribute or an event, and check what comes out. `MockHttpClient` from `cfb-fetch-mocks` stands in
for the backend. `cfb-session-proposal/ui-components/test/cfb-updates-sessions.test.js` is a short example to read
first. The backend has its own tests in `backend-code/test/`.

## The feature prompt

You run this same feature twice: once cold in [Connections](./README.md#1-connections) as a baseline, and again in
[Loop 2](./README.md#loop-2) (where Partner B adds one line about `docs/`). Copy it from here each time:

```text
Add "register to a session" to example-app.

A + button on each session card asks for the participant's name and registers them.
The card shows the new attendee when the server pushes the update.

Backend: add a backend call supporting adding an attendee to a session. It saves the attendee to the inline data structure
and pushes the update over the WebSocket.

Write tests.
```
