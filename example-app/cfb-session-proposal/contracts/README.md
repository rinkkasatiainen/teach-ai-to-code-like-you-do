# cfb-session-proposal — contracts

The **wire contract** Session Proposal produces when it *writes* a session:

- `requests/put-session.example.json` — the request body sent to
  `PUT /api/sessions/{eventId}/{sessionId}` (a create/replace) and, as a partial,
  to `PATCH …` (an edit).

Note the *proposal* shape has no `id` (the id is in the URL) and need not carry
everything Discovery later reads back — Proposal emits what a proposer knows.
Same domain noun, a different contract from Discovery's read model.

Use it as a contract test: Proposal proves it sends this shape; the backend
proves it accepts exactly these fields.
