# Tutorial: show loader errors on the board

When the backend is down, the two loaders turn red and dispatch `cfb-loader-error`, and nothing listens. In this
lesson you make the board show the error. Along the way you write a contract, a test-first element, a change to the
orchestrator and some CSS, which is most of what the house style asks for.

It takes about 30 minutes. Work on a throwaway branch, or undo it at the end (last section).

## Before you start

From `example-app/`:

```bash
yarn install
yarn test
```

Everything should be green. Keep `cfb-board-administration/ui-components` open in a second terminal with
`yarn test:watch`.

## Where the code goes

The error is dispatched by two capabilities (discovery and scheduling). Showing it is board-level coordination, so
it belongs to **board administration**, the capability that owns the orchestrator. The loaders stay untouched.

The plan follows "events up, data down":

```text
cfb-session-loader ──cfb-loader-error──▶ cfb-board-orchestrator ──data-error-message──▶ cfb-loader-error-notice
       (up, bubbling)                         (finds .listens-loader-errors)               (renders only)
```

## Step 1: pin the event shape

The orchestrator is about to depend on the `detail` of `cfb-loader-error`. Write that down where board
administration keeps its contracts.

Create `cfb-board-administration/contracts/schemas/loader-error.js`:

```js
import { expect } from 'chai'

/** detail of `cfb-loader-error`, dispatched by the schedule and session loaders */
export const loaderErrorDetailSchema = {
  loader: (value) => expect(value).to.be.oneOf(['schedule', 'sessions']),
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  error: (value) => expect(value).to.be.a('string').and.not.be.empty,
}
```

Create `cfb-board-administration/contracts/builders/loader-error.js`:

```js
import { Randomizer } from 'cfb-testing-utils'

/** Build detail of a `cfb-loader-error` the orchestrator listens for. */
export function loaderErrorDetailWith(overrides = {}) {
  return {
    loader: Randomizer.fromList(['schedule', 'sessions']),
    eventId: `evt-${Randomizer.stringOf(4)}`,
    error: `HTTP 404 on GET /api/${Randomizer.stringOf(6)}`,
    ...overrides,
  }
}
```

Export both at the end of `contracts/index.js`:

```js
export { loaderErrorDetailWith } from './builders/loader-error.js'
export { loaderErrorDetailSchema } from './schemas/loader-error.js'
```

Add both names to the import list at the top of `contracts/test/shapes.contract.test.js`, and this block at the
end:

```js
describe('board-admin loader error contract', () => {
  it('loaderErrorDetailWith()', () => {
    expect(loaderErrorDetailWith()).to.matchSchema(loaderErrorDetailSchema)
    expect(loaderErrorDetailWith({ loader: 'sessions' })).to.matchSchema(loaderErrorDetailSchema)
  })
})
```

Run `yarn test` in `cfb-board-administration/contracts/`. Three tests pass. Try adding `extra: 1` to the builder's
return value: the test fails with *expected … to not have extra keys*. That is `matchSchema` refusing a field
nobody agreed on. Take it out again.

## Step 2: test the notice before it exists

Create `cfb-board-administration/ui-components/test/cfb-loader-error-notice.test.js`:

```js
import { expect } from 'chai'
import { cleanup, defineOnce, fixture } from 'cfb-testing-utils'
import { CfbLoaderErrorNotice } from '../index.js'

describe('<cfb-loader-error-notice>', () => {
  beforeEach(() => {
    defineOnce(CfbLoaderErrorNotice.elementName, CfbLoaderErrorNotice)
  })

  afterEach(cleanup)

  it('shows nothing before an error arrives', async () => {
    const el = await fixture('<cfb-loader-error-notice></cfb-loader-error-notice>')

    expect(el.textContent.trim()).to.equal('')
  })

  it('shows the message from data-error-message', async () => {
    const el = await fixture('<cfb-loader-error-notice></cfb-loader-error-notice>')

    el.setAttribute('data-error-message', 'sessions: HTTP 404 on GET /api/sessions/x')

    expect(el.textContent).to.include('HTTP 404 on GET /api/sessions/x')
  })

  it('shows markup in the message as text', async () => {
    const el = await fixture('<cfb-loader-error-notice></cfb-loader-error-notice>')

    el.setAttribute('data-error-message', '<b>boom</b>')

    expect(el.querySelector('b')).to.be.null
    expect(el.textContent).to.include('<b>boom</b>')
  })
})
```

The watcher goes red: `CfbLoaderErrorNotice` is not exported. Notice what the tests touch: an attribute in, text
out. They don't know how the element renders.

## Step 3: make it pass

Create `cfb-board-administration/ui-components/src/cfb-loader-error-notice.js`:

```js
// Shows the latest loader error. Renders only: the orchestrator decides when
// there is an error and passes the message down as an attribute.
export class CfbLoaderErrorNotice extends HTMLElement {
  static elementName = 'cfb-loader-error-notice'
  static definedAttributes = { message: 'data-error-message' }

  static get observedAttributes() {
    return [CfbLoaderErrorNotice.definedAttributes.message]
  }

  connectedCallback() {
    this.#render()
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return
    this.#render()
  }

  #render() {
    const message = this.getAttribute(CfbLoaderErrorNotice.definedAttributes.message)
    if (!message) {
      this.innerHTML = ''
      return
    }

    this.innerHTML = '<p class="cfb-loader-error-notice__message" role="alert"></p>'
    this.querySelector('p').textContent = message
  }
}
```

Register and export it in `cfb-board-administration/ui-components/index.js`:

```js
import { CfbBoardOrchestrator } from './src/cfb-board-orchestrator.js'
import { CfbLoaderErrorNotice } from './src/cfb-loader-error-notice.js'

export class BoardAdministrationModule {
  // …
  async run() {
    customElements.define(CfbBoardOrchestrator.elementName, CfbBoardOrchestrator)
    customElements.define(CfbLoaderErrorNotice.elementName, CfbLoaderErrorNotice)
  }
}

export { CfbBoardOrchestrator, CfbLoaderErrorNotice }
```

Green. Things to notice in what you wrote:

- the element is registered by its Shell module, not at the bottom of its own file;
- `#render()` is the only method that writes the DOM, and it is safe to call from either callback;
- the message goes in through `textContent`, so the third test passes without an escape function;
- no CSS in the element, only a BEM class name.

## Step 4: let the orchestrator pass the error down

Add a test to `cfb-board-administration/ui-components/test/cfb-board-orchestrator.test.js`. Import
`loaderErrorDetailWith` next to `loaderSignalDetailWith`, then:

```js
it('passes a loader error down to .listens-loader-errors', async () => {
  const el = await fixture(`
    <cfb-board-orchestrator>
      <div class="listens-loader-errors"></div>
    </cfb-board-orchestrator>
  `)
  const detail = loaderErrorDetailWith({ loader: 'sessions', error: 'HTTP 404 on GET /api/sessions/x' })

  el.dispatchEvent(
    new CustomEvent('cfb-loader-error', {
      bubbles: true,
      composed: true,
      detail,
    }),
  )

  expect(el.querySelector('.listens-loader-errors').getAttribute('data-error-message'))
    .to.equal('sessions: HTTP 404 on GET /api/sessions/x')
})
```

The target is a plain `<div>`. The orchestrator finds targets by hook class, so its test needs neither the notice
nor a loader. Red.

In `src/cfb-board-orchestrator.js`, add the listener in `connectedCallback`, remove it in `disconnectedCallback`,
and add the handler:

```js
this.addEventListener('cfb-loader-error', this.#onLoaderError)      // connectedCallback
this.removeEventListener('cfb-loader-error', this.#onLoaderError)   // disconnectedCallback

#onLoaderError = (e) => {
  const { loader, error } = e.detail
  this.querySelectorAll('.listens-loader-errors').forEach((el) => {
    el.setAttribute('data-error-message', `${loader}: ${error}`)
  })
}
```

Green: seven tests in `ui-components`. The handler is an arrow field, so the same reference is removed on
disconnect, and the existing "stops updating children after disconnectedCallback" test keeps you honest.

## Step 5: put it on the page

In `index.html`, inside `<cfb-board-orchestrator>`, right after the `loader-status` div:

```html
<cfb-loader-error-notice class="listens-loader-errors"></cfb-loader-error-notice>
```

The theme has no error colours yet. Components use theme variables, never raw values, so add them first, at the
end of the light-mode `:root` block in `cfb-tokens/css/themes/default.css`:

```css
    /* Errors */
    --cfb-error-text:   #b71c1c;
    --cfb-error-bg:     #ffebee;
    --cfb-error-border: #c62828;
```

Create `cfb-tokens/css/molecules/cfb-loader-error-notice.css`:

```css
/* ── <cfb-loader-error-notice> - latest loader failure ───────── */
.cfb-loader-error-notice__message {
    margin:        0;
    padding:       var(--space-1) var(--space-3);
    color:         var(--cfb-error-text);
    background:    var(--cfb-error-bg);
    border-bottom: 1px solid var(--cfb-error-border);
}
```

and import it in `cfb-tokens/css/styles.css` with the other molecules:

```css
@import 'molecules/cfb-loader-error-notice.css';
```

Start the app with `yarn start` **without** the backend. Both loaders go red and the notice shows the message of
whichever loader failed last. Start the backend and reload: the notice is gone.

## What you practised

| You did                                      | The rule                                                           |
|----------------------------------------------|--------------------------------------------------------------------|
| put the code in board administration         | code lives in the capability that owns the job                     |
| left the loaders untouched                   | they already dispatch; capabilities don't reach into each other    |
| schema + builder + contract test first       | a payload two sides depend on is pinned in `contracts/`            |
| notice renders, orchestrator decides         | one responsibility per element                                     |
| event up, attribute down, hook class         | the DOM is the wiring; nobody imports anybody                      |
| CSS in `cfb-tokens`                          | components carry class names only                                  |

## Try next

- The notice never clears. Write the test first: after `cfb-sessions-loaded` for the same event, the orchestrator
  removes `data-error-message`.
- Make the discovery and scheduling loader tests check their error `detail` against `loaderErrorDetailSchema`.
  That is the other half of the contract: the producers prove they send what the consumer relies on.

To undo the lesson, from `example-app/`:

```bash
git restore cfb-board-administration cfb-tokens index.html
git clean -fd cfb-board-administration cfb-tokens
```
