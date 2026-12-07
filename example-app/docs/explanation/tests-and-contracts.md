# Why the tests are trusted

The capabilities never import each other, and the tests stub the backend. Both choices make code easy to change,
and both remove a safety net: the compiler can't tell you that two sides stopped agreeing, and a stub can say
anything. The test setup in this repo exists to put those nets back.

## Real browser, observable behaviour

Tests run in headless Chrome with `@web/test-runner`, mocha and chai. Custom elements, IndexedDB, `FormData`,
`ElementInternals` and event bubbling are browser features, and a simulated DOM gets the edge cases wrong
(callback order, form validity, async IndexedDB).

A test checks what someone outside the element can see: text in the DOM, an attribute on a child, a dispatched
event and its `detail`, a recorded HTTP call, a row in the store, `dataset.state`. It never calls a private method
and never compares `innerHTML` strings. If you can rewrite the element and its tests stay green, the tests
describe behaviour.

A parent's test stops at the seam. `cfb-schedule`'s test checks that a `cfb-session-card` got a
`data-session-details` attribute containing the title. How the card renders is the card's test.

## Two kinds of contract test

| | Shape contract | Substitutability contract |
|---|---|---|
| Question | Do both sides still agree on the message? | Is the fake still telling the truth? |
| Where | `cfb-*/contracts/test/shapes.contract.test.js`, plus `matchSchema` in component tests | `cfb-fetch/mocks/test/`, `cfb-session-discovery/ui-components/test/session-store.contract.test.js` |
| How | Validate example JSON, builder output and real event `detail` against one schema | Run one test file twice, once against the real thing, once against the fake |

### Shape contracts

Discovery's loader test checks the event it dispatches with
`expect(event.detail).to.matchSchema(sessionDataReceivedDetailSchema)`. The schema lives in
`cfb-session-discovery-contracts`. The same package's own test checks that `events/*.example.json` and every
builder satisfy the same schema.

`matchSchema` (in `testing-utils/chai-helpers.js`) fails on a missing key, an invalid value, **and an extra key**.
The last rule is what makes it a contract: a field nobody agreed on can't slip into a payload and quietly become
something a consumer depends on. Wrap a field in `optional(...)` when it may be absent.

### Substitutability contracts

Component tests inject `MockHttpClient` instead of the real `cfb-fetch` client. That is only safe if the mock
behaves like the real client: throws the same error on 404, returns `null` on 204, hangs when told to.
`cfb-fetch/mocks/test/http-client.contract.test.js` checks that. `yarn test` in `cfb-fetch/mocks/` runs it twice:
once with an import map pointing the harness at `MockHttpClient`, once at the real client with MSW intercepting
the network.

The session store works the same way. Component tests swap `src/session-store.js` for
`test/helpers/fake-session-store.js` through the import map in `web-test-runner.config.mjs`.
`session-store.contract.test.js` runs against the fake in the default config and against real IndexedDB in
`web-test-runner.store-real.config.mjs`. `yarn test` in discovery runs both.

A fake that no contract test checks makes every test that uses it unreliable. If you add a method to a store, add
it to the contract suite, and the fake run will fail until the fake has it too.

## Where the stubs come from

- **HTTP**: always `MockHttpClient` from `cfb-fetch-mocks`, injected through the capability's Shell module
  (`new SessionDiscoveryModule({ http }).configure()`). Capabilities never use MSW and never stub `fetch`. MSW
  lives only in `cfb-fetch/mocks`, which owns the network boundary.
- **Response bodies**: from the capability's contract builders, such as `sessionsCollectionWith({ sessions })`. A
  builder randomises every field and lets the test fix only the one it is about.
- **WebSocket**: `FakeWebSocket` from `cfb-testing-utils`, installed as `window.WebSocket`. The test plays the
  server: `open()`, `receive(frame)`, `serverClose()`.
- **Stores**: the fake modules in `test/helpers/`, swapped in by import map and licensed by the store contract.

## Builders and the gap they don't close

Builders keep test data honest about *shape*: the contracts package checks that `sessionWith()` matches
`sessionSchema`. They do not check that the backend sends that shape. Today it doesn't: the schemas say `day` is a
number and the format is `sessionType`, while the backend sends `day: "Wednesday"` and `sessionFormat`. Every test
is green, because the schema, the builders and the examples were all written by hand and agree with each other.

The fix, described in the Modern Guides as "pin contracts to real responses", is to record a real backend response
into `contracts/be-responses/` and add a test that compares builder output with it. That step is missing here. It
is the frontend half of the [capability split](capabilities.md#frontend-and-backend-in-the-same-capability)
that this repo leaves out.

## Testing error handling

Error paths get tests like happy paths do, and the mock makes them cheap: a route with `{ status: 404 }` makes the
client throw, `{ hang: true }` keeps it in flight. The loader tests show the pattern: 200 dispatches the data event
and `dataset.state` is `done`, 404 dispatches `cfb-loader-error` and `dataset.state` is `error`, a hanging request
leaves `dataset.state` at `loading`. The live-updates test covers a non-JSON frame and an unknown `type`.

Writes have no error handling yet, so `cfb-updates-sessions` has no error tests. A new writer should have both.

## Testing the orchestrator

The orchestrator imports nothing, so its test needs no other capability. Mount it with plain `<div>`s carrying the
hook classes, dispatch the signals it listens for with builder-made `detail`, and assert on the attributes of the
`<div>`s. Its third test removes it from the DOM and checks the `<div>`s stop changing, which proves the listeners
were removed.
