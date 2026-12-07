# How to test

Recipes for each kind of element. Every example uses helpers from `cfb-testing-utils` and runs in the browser.
Why the tests look like this: [tests-and-contracts.md](../explanation/tests-and-contracts.md).

## Run the tests

```bash
yarn test                                   # from example-app/: every package
cd cfb-session-proposal/ui-components
yarn test                                   # one package
yarn test:watch                             # re-run on save
yarn test:manual                            # keeps a browser open for DevTools
```

A new test file is picked up automatically if it matches `test/**/*.test.js`.

## Set up a test file

```js
import { expect, use } from 'chai'
import { MockHttpClient } from 'cfb-fetch-mocks'
import { sessionWith, sessionsCollectionWith } from 'cfb-session-discovery-contracts'
import { cleanup, defineOnce, fixture, fixtureAndWaitFor, schemaMatcher, waitForEvent } from 'cfb-testing-utils'
import { SessionDiscoveryModule, CfbSessionLoader } from '../index.js'

use(schemaMatcher)

beforeEach(() => defineOnce(CfbSessionLoader.elementName, CfbSessionLoader))
afterEach(cleanup)
```

- Import elements from `../index.js`, the package's public entry, and event constants from `../src/session-events.js`.
- `defineOnce` because all test files of a package share one page, and `define` twice throws.
- `cleanup` removes `#testRoot`, which `fixture` created. Never clear `document.body`.
- Test data comes from the capability's own `-contracts` builders. Fix only the fields the test is about.

## A renderer: attribute in, DOM out

```js
it('shows the attendee initials', async () => {
  const session = sessionWith({ attendees: [{ initials: 'AK', name: 'Alice Kent' }] })
  const el = await fixture('<cfb-session-card></cfb-session-card>')

  el.setAttribute('data-session-details', JSON.stringify(session))

  expect(el.querySelector('.cfb-avatars').textContent).to.include('AK')
})
```

`attributeChangedCallback` runs synchronously, so assert on the next line. Expand counts as 0, 1, 2, many when a
renderer shows a list.

## A publisher: user action in, event out

```js
it('dispatches cfb-session-removed with the session id', async () => {
  const el = await fixture('<cfb-session-card></cfb-session-card>')
  el.setAttribute('data-session-details', JSON.stringify(sessionWith({ id: 's1' })))

  const removed = waitForEvent(el, SESSION_REMOVED)
  el.querySelector('[data-action="remove"]').click()
  const event = await removed

  expect(event.bubbles).to.be.true
  expect(event.detail).to.matchSchema(sessionRemovedDetailSchema)
  expect(event.detail.sessionId).to.equal('s1')
})
```

Start waiting **before** the action. To prove an event did **not** fire, use `countEvents(el, NAME)` and expect
`{ [NAME]: 0 }`.

## A writer: event in, HTTP call out

```js
let http

beforeEach(async () => {
  http = MockHttpClient.with([
    ['DELETE', '/api/sessions/evt-a/s1', { status: 204 }],
  ])
  await new SessionProposalModule({ http }).configure()
  defineOnce('cfb-updates-sessions', CfbUpdatesSessions)
})

it('DELETEs on cfb-session-removed', async () => {
  const el = await fixture('<cfb-updates-sessions data-event-id="evt-a"></cfb-updates-sessions>')

  const done = waitForEvent(el, 'cfb-sessions-backend-updated')
  el.dispatchEvent(new CustomEvent(SESSION_REMOVED, { bubbles: true, composed: true, detail: { sessionId: 's1' } }))
  await done

  expect(http.calls.map((c) => `${c.method} ${c.path}`)).to.include('DELETE /api/sessions/evt-a/s1')
})
```

- Configure the **Shell module** with the mock. That is the same path `index.js` uses with the real client.
- One route per `[method, path, response]`. An unlisted route throws `MockHttpClient: no handler for …`.
- `http.calls` records `{ method, path, body }`. Assert on the body when the request shape matters.
- Await a completion signal from the element. If it has none, `await tick()` and then assert.

## A loader: success, failure, in flight

```js
beforeEach(async () => {
  const http = MockHttpClient.with([
    ['GET', '/api/sessions/evt-a', { status: 200, body: sessionsCollectionWith({ eventId: 'evt-a', sessions: SESSIONS }) }],
    ['GET', '/api/sessions/missing', { status: 404 }],
    ['GET', '/api/sessions/slow', { hang: true }],
  ])
  await new SessionDiscoveryModule({ http }).configure()
})

it('404 → cfb-loader-error and state error', async () => {
  const { el, event } = await fixtureAndWaitFor(
    '<cfb-session-loader data-event-id="missing"></cfb-session-loader>', 'cfb-loader-error')

  expect(event.detail).to.include({ loader: 'sessions', eventId: 'missing' })
  expect(el.dataset.state).to.equal('error')
})
```

`fixtureAndWaitFor` attaches the listener before mounting, for elements that dispatch from `connectedCallback`.
Write the three cases for every element that calls the backend: 2xx, non-2xx, hang. A writer gets the same three.

## A store boundary: events in, store rows and signal out

The default test config swaps the real store for `test/helpers/fake-*-store.js` with an import map. Write through
events, read through the store module:

```js
import * as sessionStore from '../src/session-store.js'   // resolves to the fake in tests

afterEach(() => sessionStore.resetForTests?.())

it('cfb-session-removed deletes the row', async () => {
  await sessionStore.saveSessions([sessionWith({ id: 'keep' }), sessionWith({ id: 'gone' })])
  const el = await fixture('<cfb-session-store-updates></cfb-session-store-updates>')

  const loaded = waitForEvent(el, 'cfb-sessions-loaded')
  el.dispatchEvent(new CustomEvent(SESSION_REMOVED, { bubbles: true, composed: true, detail: { eventId: 'e', sessionId: 'gone' } }))
  await loaded

  expect((await sessionStore.getAllSessions()).map((s) => s.id)).to.deep.equal(['keep'])
})
```

When you add a store function, add it to the fake **and** to `session-store.contract.test.js`, which runs against
both the fake and real IndexedDB.

## A WebSocket listener

```js
let OriginalWebSocket

beforeEach(() => {
  OriginalWebSocket = window.WebSocket
  window.WebSocket = FakeWebSocket
  FakeWebSocket.reset()
})

afterEach(async () => {
  window.WebSocket = OriginalWebSocket              // first: the runner uses a real socket
  cleanup()
  await Promise.all(FakeWebSocket.instances.filter((s) => s.closeRequested).map((s) => s.closed))
})

it('translates sessionUpdated', async () => {
  const el = await fixture(`<cfb-live-session-updates data-url="${WS_URL}" data-event-id="evt-a"></cfb-live-session-updates>`)
  FakeWebSocket.last.open()

  const updated = waitForEvent(el, SESSION_UPDATED)
  FakeWebSocket.last.receive({ type: 'sessionUpdated', session: sessionWith({ eventId: 'evt-a' }) })

  expect((await updated).detail).to.matchSchema(sessionUpdatedDetailSchema)
})
```

Assert on plain data (`FakeWebSocket.instances.map((s) => s.url)`), not on socket objects: a failing diff that
contains a socket hangs the runner.

## The orchestrator

Mount it around plain elements with the hook classes, dispatch signals, check attributes:

```js
const el = await fixture(`
  <cfb-board-orchestrator>
    <div class="listens-schedule-updates"></div>
  </cfb-board-orchestrator>`)

el.dispatchEvent(new CustomEvent('cfb-sessions-loaded', {
  bubbles: true, composed: true, detail: loaderSignalDetailWith({ eventId: 'evt-a', updatedAt: 2 }),
}))

expect(el.querySelector('.listens-schedule-updates').getAttribute('data-latest-updated-at')).to.equal('2')
```

Add a test that removes the orchestrator and checks the targets stop changing.

## A contract

In the capability's `contracts/` package, for each new event or response:

1. Add `events/<name>.example.json` as `{ event, bubbles, composed, detail }` (or `be-responses/…`).
2. Add a `…DetailSchema` in `schemas/` and a `…DetailWith()` builder in `builders/`; export both from `index.js`.
3. In `test/shapes.contract.test.js`, check the example and the builder against the schema. Fetch the example with
   `fetch(new URL('../events/<name>.example.json', import.meta.url))`; never copy it into the test.
4. In the component test, `expect(event.detail).to.matchSchema(…DetailSchema)`.

## Waiting

| What changed the DOM                     | Wait                                        |
|------------------------------------------|---------------------------------------------|
| `setAttribute`, `click()`, sync dispatch | nothing                                     |
| a promise chain inside the element       | `await tick()`                              |
| `fetch`, IndexedDB, a socket             | `await waitForEvent(el, 'the-signal')`      |
| nothing you can observe                  | `await waitUntil(() => condition)`, last resort |
