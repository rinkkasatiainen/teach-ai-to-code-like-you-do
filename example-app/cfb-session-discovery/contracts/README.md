# cfb-session-discovery — contracts

The **wire contracts** Session Discovery publishes — JSON examples, **schemas**,
and **builders** — so providers and consumers can agree on shapes without sharing
implementation code.

## Artifacts

| Path | What |
|------|------|
| `be-responses/get-sessions.example.json` | Backend read model: a HAL collection (`application/hal+json`), sessions in `_embedded.sessions` |
| `events/cfb-session-data-received.example.json` | Initial-fetch DOM event |
| `events/cfb-session-removed.example.json` | Remove DOM event (id only) |
| `events/cfb-sessions-loaded.example.json` | Store-updates completion signal |
| `schemas/` | chai `matchSchema` validators |
| `builders/` | randomised builders whose output must satisfy the schemas |

## Public API (for other capabilities' tests)

```js
import {
  sessionWith,
  sessionDataReceivedDetailWith,
  sessionDataReceivedDetailSchema,
} from 'cfb-session-discovery-contracts'
```

Add `cfb-session-discovery-contracts` as a **devDependency**. Builders are for tests;
production code never imports this package.

## Contract tests

```bash
npm test   # from this package — validates examples + builders against schemas
```
