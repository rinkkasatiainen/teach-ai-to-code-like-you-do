# cfb-session-lifecycle — contracts

The **wire contract** Session Lifecycle publishes for live pushes:

- `events/cfb-session-updated.example.json` — the DOM event re-emitted from a
  WebSocket `sessionCreated` or `sessionUpdated` push. A companion `cfb-session-removed`
  carries `{ eventId, sessionId }`.

Lifecycle uses the **same DOM event names** as Discovery (`cfb-session-updated`,
`cfb-session-removed`) — that's the shared protocol — but its `detail` framing is
its own: it carries the `eventId` the socket reported alongside the changed
session. Same name, a different contract; no shared payload module.

Use it as a contract test: Lifecycle proves each socket push becomes this event
shape; the store that listens proves it only relies on these fields.
