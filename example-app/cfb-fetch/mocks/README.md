# cfb-fetch-mocks

Contract-tested `MockHttpClient` for the CodeFreeze Board.

Capabilities **never** import `cfb-fetch` and **never** touch MSW. In tests they
inject this mock the same way the composition root injects the real client:

```js
import { MockHttpClient } from 'cfb-fetch-mocks'

const http = MockHttpClient.with([
  ['GET', '/api/sessions/evt-a', { status: 200, body: SESSIONS }],
  ['GET', '/api/sessions/missing', { status: 404 }],
  ['GET', '/api/sessions/slow', { hang: true }],
])

await new SessionDiscoveryModule({ http }).configure()
```

## Why this package exists

`MockHttpClient` is only trustworthy because **one contract suite** in `test/`
is run twice:

| Script | Config | Implementation under test |
|--------|--------|---------------------------|
| `npm run test:contract:mock` | import map → `harness.mock.js` | `MockHttpClient` |
| `npm run test:contract:real` | no map → `harness.js` | `createAuthorizedHttpClient` + **MSW** |

If both runs pass, the mock and the real client are proven interchangeable for
everything the contract covers — which is what licenses every capability suite
to inject the mock. MSW lives here (and only here in the fetch family), because
this is the package that proves the double against the network boundary.

## Route shape

Each route is a `[method, path, response]` tuple — method and path stay separate
(no base URL; path is what the capability passes to `httpGet` / …):

| Response field | Meaning |
|----------------|---------|
| `status` | HTTP status; non-2xx throws `Error('HTTP <status> on <METHOD> <path>')` |
| `body` | Returned on 2xx (except 204 → `null`) |
| `hang` | Promise never settles (in-flight scenarios) |

`http.calls` records `{ method, path, body? }` for assertions.
