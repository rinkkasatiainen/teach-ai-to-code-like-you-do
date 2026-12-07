# Packages and dependencies

Every folder at the top of `example-app/` is a package, or a pair of packages. The root `package.json` lists them
as yarn workspaces, so `yarn install` links them by name. The browser does not use the workspaces: it resolves
the bare names through the import map in `index.html`.

## The packages

| Folder                              | Package name                                         | Kind                   | Injected `http`? |
|-------------------------------------|------------------------------------------------------|------------------------|------------------|
| `cfb-session-discovery/`            | `cfb-session-discovery` + `-contracts`               | business capability    | yes              |
| `cfb-session-proposal/`             | `cfb-session-proposal` + `-contracts`                | business capability    | yes              |
| `cfb-session-scheduling/`           | `cfb-session-scheduling` + `-contracts`              | business capability    | yes              |
| `cfb-session-lifecycle/`            | `cfb-session-lifecycle` + `-contracts`               | business capability    | no (WebSocket)   |
| `cfb-session-categorization/`       | `cfb-session-categorization` + `-contracts`          | supporting capability  | no               |
| `cfb-board-administration/`         | `cfb-board-administration` + `-contracts`            | supporting capability  | no               |
| `cfb-design-system/`                | `cfb-design-system`                                  | library (UI elements)  | no               |
| `cfb-tokens/`                       | `cfb-tokens`                                         | library (CSS only)     | n/a              |
| `cfb-shell/`                        | `cfb-shell`                                          | infrastructure         | n/a              |
| `cfb-fetch/client/`                 | `cfb-fetch`                                          | infrastructure         | n/a              |
| `cfb-fetch/mocks/`                  | `cfb-fetch-mocks`                                    | test double            | n/a              |
| `testing-utils/`                    | `cfb-testing-utils`                                  | test tooling           | n/a              |

## What each capability does

| Capability             | Owns                                                                                       | Talks to the backend      |
|------------------------|--------------------------------------------------------------------------------------------|---------------------------|
| session-discovery      | the session read model in IndexedDB, the board (`cfb-schedule`) and the cards              | `GET /api/sessions/:e`    |
| session-proposal       | adding, editing, removing sessions; the "add random session" demo button                   | `PUT`, `PATCH`, `DELETE`, `POST /demo/…` |
| session-scheduling     | the conference metadata (name, place, date) and the header                                 | `GET /api/schedule/:e`    |
| session-lifecycle      | the WebSocket feed; turns server pushes into DOM events                                    | `ws://…/ws/sessions/:e`   |
| session-categorization | the label → colour vocabulary (`cfb-label`) and the session format picker                  | none                      |
| board-administration   | the orchestrator that tells the board when to refresh                                      | none                      |

## Folder shape of a capability

```text
cfb-session-<name>/
├── ui-components/            package "cfb-session-<name>"
│   ├── index.js              the Shell module + element exports
│   ├── src/
│   │   ├── cfb-*.js          one custom element per file
│   │   ├── backend-api.js    this capability's paths and verbs (if it calls HTTP)
│   │   ├── session-events.js this capability's event names and factories
│   │   └── *-store.js        IndexedDB access (if it owns stored data)
│   └── test/
│       ├── web-test-runner.config.mjs
│       ├── helpers/fake-*.js  in-memory doubles, swapped in by import map
│       └── *.test.js
└── contracts/                package "cfb-session-<name>-contracts"
    ├── be-responses/         example backend responses (*.example.json)
    ├── requests/             example request bodies
    ├── events/               example DOM events: { event, bubbles, composed, detail }
    ├── schemas/              matchSchema validators
    ├── builders/             randomised test-data builders (sessionWith, …)
    └── test/shapes.contract.test.js
```

Libraries (`cfb-design-system`, `cfb-tokens`) are flat: they have no `contracts/`, because they know nothing about
sessions.

## Allowed dependencies

| From                     | May import                                                   | Must not import                         |
|--------------------------|--------------------------------------------------------------|-----------------------------------------|
| a capability's `src/`    | files in its own `src/`                                      | another capability, `cfb-fetch`, `cfb-design-system`, its own `contracts/` |
| a capability's `test/`   | its own `src/`, its own `-contracts`, `cfb-fetch-mocks`, `cfb-testing-utils`, chai | another capability's `src/`  |
| a `contracts/` package   | `cfb-testing-utils`, chai (peer)                             | any `ui-components` package             |
| `cfb-design-system`      | nothing                                                      | any capability                          |
| `index.js` (app entry)   | every Shell module, `cfb-shell`, `cfb-fetch`                 | a capability's `src/` files directly    |

Design-system and categorization elements are used by **writing their tag in HTML** (`<cfb-menu>`, `<cfb-label>`),
never by importing them. They work because their Shell module registered them at startup.

A capability's test may use another capability's `-contracts` package only when it consumes that capability's events.
No capability does today.

## Wiring a package into the app

A new package needs three entries, all checked by running the app:

1. **Root `package.json` `workspaces`**: already covered for `cfb-*/ui-components` and `cfb-*/contracts`.
2. **Import map in `index.html`**: `"cfb-session-<name>": "./cfb-session-<name>/ui-components/index.js"`.
3. **`index.js`**: `shell.addModule(new <Name>Module({ http }))`, passing `http` only if it calls the backend.

## Real-app note

Here the backend is one Node app in `../backend-code/`, and `contracts/` is a frontend-only folder. In a real
product each capability folder would also hold its backend half and share one contracts package between them.
[Capabilities](../explanation/capabilities.md#frontend-and-backend-in-the-same-capability) explains why that is not
done here.
