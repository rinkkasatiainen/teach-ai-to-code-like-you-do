# Conventions

The look-it-up rules for code in `example-app/`. Why they exist is in the explanation files.

## Naming

| Thing                    | Convention                                         | Example                                     |
|--------------------------|----------------------------------------------------|---------------------------------------------|
| Capability folder        | `cfb-session-<what the business does>`             | `cfb-session-proposal`                      |
| Custom element           | `cfb-` + kebab-case, says what it does             | `cfb-session-store-updates`, `cfb-updates-sessions` |
| Element class            | PascalCase of the tag                              | `CfbSessionStoreUpdates`                    |
| Event name               | `cfb-` + noun + past-tense verb                    | `cfb-session-created`, `cfb-schedule-loaded` |
| Event constant           | `SESSION_<VERB>` in `session-events.js`            | `SESSION_REMOVED`                           |
| Event factory            | `cfb` + PascalCase of the event                    | `cfbSessionRemoved(sessionId)`              |
| Data attribute           | `data-` + kebab-case                               | `data-latest-updated-at`                    |
| Hook class               | `listens-<what changes>`                           | `.listens-schedule-updates`                 |
| CSS block / element / modifier | `cfb-block`, `cfb-block__element`, `cfb-block--modifier` | `cfb-card__title`, `cfb-tag--blue` |
| Builder                  | `<thing>With(overrides)`                           | `sessionWith({ title: 'Pinned' })`          |
| Schema                   | `<thing>Schema`, `<event>DetailSchema`             | `sessionRemovedDetailSchema`                |

## Component shape

```js
import { cfbSomethingHappened } from './session-events.js'

export class CfbThing extends HTMLElement {
  static elementName = 'cfb-thing'
  static definedAttributes = { details: 'data-details' }

  static get observedAttributes() {
    return [CfbThing.definedAttributes.details]
  }

  #details = null                               // private state, never public fields

  connectedCallback() {
    this.addEventListener('click', this.#onClick)
    this.#render()
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onClick)
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return
    this.#details = JSON.parse(newValue)
    this.#render()
  }

  #onClick = () => {                            // arrow field: stable reference, bound `this`
    this.dispatchEvent(cfbSomethingHappened(this.#details.id))
  }

  #render() {                                   // the only method that writes the DOM
    this.innerHTML = `<p class="cfb-thing__text">…</p>`
  }
}
```

- `static elementName` on every element. Register in the capability's Shell module `run()`, never at the bottom of
  the element file: `customElements.define(CfbThing.elementName, CfbThing)`.
- `attributeChangedCallback` can run before `connectedCallback`. `#render()` must work from either.
- Every listener added in `connectedCallback` is removed in `disconnectedCallback`, by the same reference.
- Escape values you put into HTML strings (see `escapeAttr` in `cfb-session-card.js`), or set `textContent`.
- Light DOM. Only the generic `cfb-flip-card` uses shadow DOM, for its animation.
- No CSS in components. Write BEM classes; the rules go in `cfb-tokens/css/<atomic layer>/<block>.css` and are
  imported from `cfb-tokens/css/styles.css`. Use the theme variables (`--cfb-text`, `--space-1`, …), not raw values.

## One responsibility per element

| Element kind      | Does                                                        | Example                       |
|-------------------|-------------------------------------------------------------|-------------------------------|
| Renderer          | reads attributes (or pulls from its store), writes DOM      | `cfb-schedule`, `cfb-session-card`, `cfb-header` |
| Publisher         | turns a user action into one bubbling event                 | `cfb-add-session-form`        |
| Loader            | calls its `backend-api.js`, dispatches the result as an event | `cfb-session-loader`        |
| Writer            | catches user events, calls its `backend-api.js`             | `cfb-updates-sessions`        |
| Listener          | turns WebSocket frames into DOM events                      | `cfb-live-session-updates`    |
| Store boundary    | the only element that writes a store; emits one "changed" event | `cfb-session-store-updates` |
| Orchestrator      | tells targets (by hook class) that something changed        | `cfb-board-orchestrator`      |

A loader does not write storage, a listener does not write storage, a renderer does not fetch.
`cfb-schedule-loader` is the exception: it writes the schedule store itself, because nothing else writes it.

## Backend seam (`backend-api.js`)

```js
let api = null

function createProposalApi(http) {
  return {
    deleteSession(eventId, sessionId) {
      return http.httpDelete(`/api/sessions/${eventId}/${sessionId}`)
    },
  }
}

export function configureProposalApi({ http }) { api = createProposalApi(http); return api }
export function getProposalApi() {
  if (!api) throw new Error('Proposal API is not configured — inject an HttpClient via configureProposalApi({ http })')
  return api
}
```

- One per capability. It owns paths and verbs only. Base URL, headers and JSON belong to `cfb-fetch`.
- The Shell module calls `configure…Api({ http })` in `configure()`. Elements call `get…Api()` when they need it.
- The client throws `Error('HTTP <status> on <METHOD> <path>')` for any non-2xx, returns `null` for 204, and parses
  `application/json` and `application/*+json` (HAL, problem+json).
- Unwrap HAL in the seam, so elements see plain data: `getSessions` returns `collection._embedded.sessions`.
- `httpPatch` sends `application/merge-patch+json`: `null` removes a field, arrays replace whole.

## Events (`session-events.js`)

- One file per capability, exporting the name constants and factory functions. Elements never call
  `new CustomEvent(...)` for a domain event inline.
- Always `bubbles: true, composed: true`. Domain events carry `_type` in `detail`.
- The name may be shared with another capability (`cfb-session-updated` exists in three). The `detail` shape is
  each capability's own, and lives in its `contracts/`.
- A handler that fully handles an event calls `e.stopPropagation()` (see `cfb-updates-sessions.js`).

## Error handling

| Where                 | Do                                                                                   |
|-----------------------|--------------------------------------------------------------------------------------|
| Loader                | `try`/`catch` around the API call. On error: `dataset.state = 'error'`, show the message, dispatch `cfb-loader-error` with `{ loader, eventId, error: err.message }`. |
| WebSocket listener    | Unparseable frame or unknown `type`: ignore it, stay `open`. Socket `error`/`close`: set `dataset.state`. Ignore events from a socket that has been replaced. |
| Writer                | `try`/`catch` around the API call. On error dispatch `cfb-write-error` with `{ writer, eventId, error: err.message }`. The existing writer has no error path yet (see known gaps); new writers use this one. |
| Missing configuration | `get…Api()` throws a message that says what to inject.                               |

Never swallow an error silently. `console.error` alone (as in the random-session button) is the minimum, not the
pattern to copy.

## Known gaps

Places where the code breaks its own rules. Don't copy them; fix them when you touch the file.

| Where                                                    | Gap                                                                                 |
|----------------------------------------------------------|-------------------------------------------------------------------------------------|
| `cfb-session-proposal/ui-components/src/cfb-updates-sessions.js` | No `try`/`catch`. A failed write is an unhandled rejection; the user sees nothing. |
| `cfb-updates-sessions.js`, `cfb-design-system/cfb-tag.js` | No `static elementName`; registered by string literal.                             |
| `cfb-session-discovery/ui-components/src/cfb-session-card.js:56` | Removes a listener with `.bind(this)`, which never matches; `#removeSession` (line 109) is unused. |
| `cfb-session-proposal/ui-components/src/builds-session-details.js:31` | Takes six of eight fields, so `sessionType` and `startTime` are dropped from every created or edited session. |
| `contracts/schemas/*` in discovery, proposal, lifecycle  | Say `day` is a number and the format field is `sessionType`. The backend sends `day: "Wednesday"` and `sessionFormat`. The examples are hand-written, not recorded from the backend. |
| `cfb-board-orchestrator.js:51`                           | `cfb-sessions-backend-updated` is only `console.log`ged.                            |
| `cfb-session-loader.js`, `index.html`                    | `data-reload-token` and `.listens-session-reloads` exist, but nothing sets them.    |
| `backend-api.js` files                                   | Build URLs by hand. The backend is HAL and offers `_links`; the app does not follow them. |
| `testing-utils/index.js`                                 | Exports a generic `sessionWith`. Use the capability's contract builder instead.     |
| `cfb-add-session-form.js`, `cfb-edit-session-form.js`    | `parseSpeaker` is duplicated inside one capability; it could be one module in `src/`. |
