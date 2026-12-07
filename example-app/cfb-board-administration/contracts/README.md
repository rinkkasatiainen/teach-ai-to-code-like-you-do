# cfb-board-administration — contracts

Board Administration has no backend of its own — it **coordinates** the other
capabilities purely through the DOM. Its contract is therefore the set of
bubbling events it consumes:

- `events/orchestrator-inputs.example.json` — the `cfb-schedule-loaded`,
  `cfb-sessions-loaded` and `cfb-sessions-backend-updated` events (each with
  `{ eventId, updatedAt }`) that the orchestrator waits on before refreshing the
  board.

The orchestrator imports none of the capabilities that raise these events; the
event names are the only agreement. A contract test pins that agreement: the
loaders prove they emit these events, the orchestrator proves it only relies on
this `detail`.
