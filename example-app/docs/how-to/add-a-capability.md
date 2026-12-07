# How to add a capability

For a new slice of what the board does, one that no existing capability owns. If you are unsure whether you need
one, read [capabilities.md › Choosing where new code goes](../explanation/capabilities.md#choosing-where-new-code-goes)
first. The example name is `cfb-interest-registration`.

## 1. Create the two packages

```bash
mkdir -p cfb-interest-registration/ui-components/{src,test/helpers}
mkdir -p cfb-interest-registration/contracts/{events,requests,schemas,builders,test}
```

The root `package.json` already includes `cfb-*/ui-components` and `cfb-*/contracts` as workspaces.

`cfb-interest-registration/ui-components/package.json`, copied from an existing capability:

```json
{
  "name": "cfb-interest-registration",
  "version": "0.1.0",
  "description": "Interest Registration capability (UI). Who intends to attend a session. Exports a Shell module; receives an HttpClient by injection.",
  "type": "module",
  "main": "index.js",
  "exports": { ".": "./index.js" },
  "scripts": {
    "test": "web-test-runner \"test/**/*.test.js\" --node-resolve --config test/web-test-runner.config.mjs",
    "test:watch": "web-test-runner \"test/**/*.test.js\" --node-resolve --config test/web-test-runner.config.mjs --watch",
    "test:manual": "web-test-runner \"test/**/*.test.js\" --node-resolve --config test/web-test-runner.config.mjs --manual"
  },
  "devDependencies": {
    "@web/dev-server-import-maps": "^0.2.1",
    "@web/test-runner": "^0.19.0",
    "chai": "^5.2.0",
    "cfb-fetch-mocks": "^0.1.0",
    "cfb-interest-registration-contracts": "^0.1.0",
    "cfb-testing-utils": "^0.1.0"
  },
  "license": "MIT"
}
```

No `dependencies`: a capability depends on nothing at runtime. `cfb-fetch` is not listed, not even as a peer.

`cfb-interest-registration/contracts/package.json`: copy `cfb-session-discovery/contracts/package.json` and change
the name, description and `exports` folders. Its only runtime dependency is `cfb-testing-utils` (for `Randomizer`
and `optional`), with chai as a peer.

Copy `test/web-test-runner.config.mjs` from `cfb-session-proposal/ui-components/test/` and from
`cfb-session-discovery/contracts/test/`.

Run `yarn install` in `example-app/` so the new packages get linked.

## 2. Write the Shell module

`ui-components/index.js`:

```js
// Capability: Interest Registration — packaged as a Shell module.
//
// Who intends to attend a session. The composition root injects an HttpClient
// (`http`); this module configures its own write seam with it (configure) and
// registers its elements (run). cfb-fetch is never imported here.

import { CfbRegisterInterest } from './src/cfb-register-interest.js'
import { CfbRegistersInterest } from './src/cfb-registers-interest.js'
import { configureInterestApi } from './src/backend-api.js'

export class InterestRegistrationModule {
  #http

  constructor({ http }) {
    this.#http = http
  }

  async configure() {
    configureInterestApi({ http: this.#http })
  }

  async activate() {}

  async run() {
    customElements.define(CfbRegisterInterest.elementName, CfbRegisterInterest)
    customElements.define(CfbRegistersInterest.elementName, CfbRegistersInterest)
  }
}

export { CfbRegisterInterest, CfbRegistersInterest }
```

A capability with no backend calls takes no constructor argument and has an empty `configure()`, like
`SessionCategorizationModule`.

## 3. Add the capability's own files in `src/`

| File                   | When                         | Shape                                                    |
|------------------------|------------------------------|----------------------------------------------------------|
| `backend-api.js`       | it calls HTTP                | `configure…Api({ http })` / `get…Api()`, paths and verbs only |
| `<noun>-events.js`     | it dispatches domain events  | name constants + factory functions, `_type` in `detail`  |
| `<noun>-store.js`      | it owns stored data          | IndexedDB functions only; one element writes it          |
| `cfb-<name>.js`        | each element                 | one responsibility, `static elementName`                 |

Write these yourself even if another capability has a near-identical file. Do not import it.

## 4. Wire it into the app

`index.html` import map:

```json
"cfb-interest-registration": "./cfb-interest-registration/ui-components/index.js"
```

`index.js`:

```js
import { InterestRegistrationModule } from 'cfb-interest-registration'
// …
shell.addModule(new InterestRegistrationModule({ http }))
```

Then place its elements in the `index.html` tree where their events need to bubble. If an element needs the
current conference, give it `class="listens-event-changes"` and the orchestrator will set `data-event-id`.

## 5. Check the boundaries

```bash
grep -rn "from 'cfb-session-\|from 'cfb-board-\|from 'cfb-fetch'\|from 'cfb-design-system'" cfb-interest-registration/ui-components/src
grep -rn "cfb-interest-registration" --include='*.js' cfb-session-* cfb-board-* cfb-design-system
```

Both should print nothing. The first finds imports out of the new capability, the second finds other code
importing it. Mentions in HTML strings (`<cfb-register-interest>`) don't match these patterns and are fine.

## 6. Run everything

```bash
yarn test          # from example-app/; the new package runs with the rest
yarn start         # with the backend running
```
