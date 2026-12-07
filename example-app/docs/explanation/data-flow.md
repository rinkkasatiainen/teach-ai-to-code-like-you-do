3# How a change reaches the screen

The board has more elements than a typical app of its size would: a loader that only fetches, a store element
that only writes, an orchestrator that only sets attributes. Each split exists so that data moves one way, and so
that every element can be tested by itself.

## Events up, data down

An element tells the world something happened by dispatching a bubbling `CustomEvent`. It does not know who
listens. An ancestor that cares listens on itself, `this.addEventListener('cfb-session-removed', …)`, and does
its job.

Going the other way, a parent changes a child by setting an attribute. The child declares it in
`observedAttributes` and reacts in `attributeChangedCallback`.

The result is that no element imports another one. The wiring is the nesting in `index.html`: move
`cfb-schedule` out of `cfb-updates-sessions` and the card's remove event no longer reaches the writer. That is the
price, and the reason the tree is drawn in a comment at the top of `index.html` and in
[the events reference](../reference/events-and-attributes.md).

## The server is the source of truth

Follow a remove from click to screen:

1. The card dispatches `cfb-session-removed` with `{ sessionId }`.
2. `cfb-updates-sessions` (proposal) catches it, stops it, and calls `DELETE /api/sessions/:eventId/:sessionId`.
3. The backend deletes it and pushes `{ type: 'sessionRemoved', … }` over the WebSocket to every client of that
   event, including this one.
4. `cfb-live-session-updates` (lifecycle) parses the frame and dispatches `cfb-session-removed` with
   `{ eventId, sessionId }`.
5. `cfb-session-store-updates` (discovery) deletes the row from IndexedDB and dispatches `cfb-sessions-loaded`.
6. `cfb-board-orchestrator` sets `data-latest-updated-at` on `.listens-schedule-updates`.
7. `cfb-schedule` reads all sessions from IndexedDB and re-renders. The card is gone.

At no point does the browser remove the card because the user clicked. Add and edit work the same way.

This costs a round trip and buys a lot. There is one path for every change, whether it came from this tab, another
tab, or `curl`. The screen never shows something the server refused. And there is no "optimistic update, then
roll back" code to get wrong.

For a new feature this means: the writer only sends the request. Showing the result is the push's job. If the
backend sends `sessionUpdated` after your request, the existing path already re-renders the card, and you write
no frontend code for it.

## One writer per store

Three things change the session store: the initial fetch, a live update and a live remove. All three arrive as DOM
events at one element, `cfb-session-store-updates`, and only that element calls `saveSessions`,
`upsertSession` and `deleteSession`. After each write it emits the same signal, `cfb-sessions-loaded`.

With one writer:

- Readers never need to know why data changed. `cfb-schedule` re-reads everything on any signal.
- The loader and the socket listener do not touch IndexedDB, so their tests need no database.
- Adding a fourth source of changes is one more listener in one file.

The store belongs to discovery. Other capabilities reach it only by dispatching an event the store element listens
for, from inside its subtree.

## Trigger down, pull up

The orchestrator does not pass sessions to `cfb-schedule`. It sets a timestamp, and the schedule pulls from the
store. Passing an array of sessions through an attribute means serialising the whole board into a string on each
change. A changing timestamp is enough to fire `attributeChangedCallback`, and the data is one `getAllSessions()`
away. The card is the exception, because one session as JSON is small.

## The orchestrator coordinates and holds no data

`cfb-board-orchestrator` listens for the completion signals. On each one it passes the event id to
`.listens-event-changes`, and on each `cfb-sessions-loaded` it tells `.listens-schedule-updates` to refresh. It
finds targets by hook class, so it imports nothing and does not know which elements it updates. The only state it
keeps is which loaders have reported for the current event id.

Put new coordination rules here, not in the elements being coordinated.

## Why so many small elements

Each element answers one question: what does it render, what does it fetch, what does it write, what does it
listen to. A test for it sets up one input (an attribute, an event, a mock response, a socket frame) and checks one
output (DOM text, a dispatched event, a recorded HTTP call, a store row). When an element does two of those, its
test has to set up both, and the test starts describing the implementation.

That is also the check for new code: if you can't say in one short sentence what an element is responsible for,
split it.
