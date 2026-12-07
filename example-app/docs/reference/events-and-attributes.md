# Events, attributes and hook classes

The element tree in `index.html` is the wiring diagram. This page lists every wire.

## The element tree

```text
cfb-board-orchestrator                        board-administration
├── cfb-schedule-loader                       scheduling     fetch schedule → IndexedDB
├── cfb-session-store-updates                 discovery      the only writer of the session store
│   ├── cfb-session-loader                    discovery      fetch sessions → event
│   └── cfb-live-session-updates              lifecycle      WebSocket → events
├── cfb-initiate-a-random-session-creation    proposal       demo button
├── cfb-header         .listens-event-changes scheduling     reads the schedule store
└── cfb-updates-sessions .listens-event-changes proposal     user writes → HTTP
    ├── cfb-add-session-form                  proposal
    └── cfb-schedule .listens-schedule-updates discovery     reads the session store, renders cards
        └── cfb-session-card (one per session) discovery
            └── cfb-flip-card                 design-system
                ├── cfb-menu                  design-system
                ├── cfb-label → cfb-tag       categorization → design-system
                └── cfb-edit-session-form     proposal
                    └── cfb-session-format    categorization
```

Who hears an event depends on where it is dispatched. `cfb-session-updated` from a card bubbles through
`cfb-schedule` to `cfb-updates-sessions`, which stops it. The same name from `cfb-live-session-updates` bubbles to
`cfb-session-store-updates`. The two never meet.

## Events (up)

All are `CustomEvent` with `bubbles: true, composed: true`, except the two edit-form events, which only bubble.

| Event                          | Dispatched by                     | `detail`                                         | Handled by                         |
|--------------------------------|-----------------------------------|--------------------------------------------------|------------------------------------|
| `cfb-session-data-received`    | `cfb-session-loader`              | `{ eventId, sessions, _type }`                   | `cfb-session-store-updates`        |
| `cfb-session-updated` (live)   | `cfb-live-session-updates`        | `{ eventId, session, _type }`                    | `cfb-session-store-updates`        |
| `cfb-session-removed` (live)   | `cfb-live-session-updates`        | `{ eventId, sessionId, _type }`                  | `cfb-session-store-updates`        |
| `cfb-sessions-loaded`          | `cfb-session-store-updates`       | `{ eventId, updatedAt }`                         | `cfb-board-orchestrator`           |
| `cfb-schedule-loaded`          | `cfb-schedule-loader`             | `{ eventId, updatedAt }`                         | `cfb-board-orchestrator`           |
| `cfb-loader-error`             | both loaders                      | `{ loader, eventId, error }`                     | nobody yet                         |
| `cfb-session-created`          | `cfb-add-session-form`            | the session fields + `_type`                     | `cfb-updates-sessions`             |
| `cfb-session-updated` (user)   | `cfb-session-card`                | the session fields + `_type`                     | `cfb-updates-sessions`             |
| `cfb-session-removed` (user)   | `cfb-session-card`                | `{ sessionId, _type }`                           | `cfb-updates-sessions`             |
| `cfb-sessions-backend-updated` | `cfb-updates-sessions`            | `{ eventId, updatedAt }`                         | `cfb-board-orchestrator` (logs it) |
| `cfb-edit-saved`               | `cfb-edit-session-form`           | `{ sessionUpdatedEvent }`                        | `cfb-session-card`                 |
| `cfb-edit-cancelled`           | `cfb-edit-session-form`           | none                                             | `cfb-session-card`                 |
| `cfb-dismiss`                  | `cfb-tag` with `data-removable`   | `{ value }` (the label)                          | the add and edit forms             |

`_type` repeats the event name inside `detail`. It is part of the contract: keep it when you add an event that
carries domain data. The completion signals (`cfb-sessions-loaded`, `cfb-schedule-loaded`,
`cfb-sessions-backend-updated`) do not carry it.

The `detail` shapes are pinned in each capability's `contracts/schemas/` and `contracts/events/`.

## Attributes (down)

| Element                    | Attribute                 | Set by                                  | Effect                                           |
|----------------------------|---------------------------|-----------------------------------------|--------------------------------------------------|
| `cfb-schedule`             | `data-latest-updated-at`  | orchestrator                            | re-reads all sessions from IndexedDB, re-renders |
| `cfb-schedule`, `cfb-header`, `cfb-updates-sessions` | `data-event-id` | orchestrator                | which conference they belong to                  |
| loaders, live feed, random button | `data-event-id`    | `index.js` (conference buttons)         | re-fetch / reconnect for that conference         |
| `cfb-live-session-updates` | `data-url`                | `index.html`                            | WebSocket base URL                               |
| `cfb-session-card`         | `data-session-details`    | `cfb-schedule`                          | the session as JSON; the card renders it         |
| `cfb-label`                | `data-label`, `data-removable` | card, forms                        | which label; whether it shows a ×                |
| `cfb-tag`                  | `data-label`, `data-color`, `data-removable` | `cfb-label`         | pill text, colour token, ×                       |
| `cfb-session-format`       | `name`, `required`        | forms                                   | form-associated control                          |
| `cfb-session-loader`       | `data-reload-token`       | nobody yet                              | would re-fetch the current conference            |

Two flavours:

- **State down**: the data itself is the attribute value (`data-session-details`). Used for one small object.
- **Trigger down**: the value only changes (`data-latest-updated-at="1736931600000"`), and the element pulls the
  data from its store. Used once data lives in IndexedDB.

## Hook classes

The orchestrator finds its targets by class, so it imports nothing and knows no tag names.

| Class                       | The orchestrator sets                                 | On                                   |
|-----------------------------|-------------------------------------------------------|--------------------------------------|
| `.listens-event-changes`    | `data-event-id` after any loader finishes             | `cfb-header`, `cfb-updates-sessions` |
| `.listens-schedule-updates` | `data-event-id` and `data-latest-updated-at`          | `cfb-schedule`                       |
| `.listens-session-reloads`  | nothing yet                                           | `cfb-session-loader`                 |

## Status attributes

Loaders and the live feed write their state to `dataset.state` and a short text, which the CSS in `index.html`
colours. Tests assert on `dataset.state`.

| Element                                 | States                                                |
|-----------------------------------------|-------------------------------------------------------|
| `cfb-session-loader`, `cfb-schedule-loader` | `initialized` (schedule only), `loading`, `done`, `error` |
| `cfb-live-session-updates`              | `idle`, `connecting`, `open`, `closed`, `error`       |

## Direct method calls

A parent may call methods on children it rendered itself. `cfb-session-card` calls `populate()` and `reset()` on
its `cfb-edit-session-form`, and `flip()` / `unflip(callback)` on its `cfb-flip-card`. Nothing calls methods on an
element it did not create.
