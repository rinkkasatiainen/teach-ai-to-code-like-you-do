# How to add a user action that changes data on the server

For a button that sends something to the backend: add, edit, remove, register. The example is a `+` button on
the session card that registers a participant for the session, owned by a new Interest Registration capability.
Swap the names for your own action.

You need: the capability that owns the action (create it first with
[add-a-capability.md](add-a-capability.md) if it is new), and the backend route, from
[`../../backend-code/docs/reference-http-api.md`](../../../backend-code/docs/reference-http-api.md).

## 1. Split the action into two elements

| Element                       | Responsibility                                       | Lives                                      |
|-------------------------------|------------------------------------------------------|--------------------------------------------|
| publisher `cfb-register-interest` | shows the button and form, dispatches one event  | inside the card, composed by tag name      |
| writer `cfb-registers-interest`   | catches the event, calls the backend             | an ancestor of `cfb-schedule` in `index.html` |

Nothing else changes. The card is not updated by your code, and the session store is not touched: the server
pushes the changed session and the existing path re-renders it
([why](../explanation/data-flow.md#the-server-is-the-source-of-truth)).

## 2. Define the event in the capability's own contract

`ui-components/src/interest-events.js`:

```js
// Interest Registration's OWN event contract. The DOM name is the wire protocol;
// the payload shape is ours.
export const INTEREST_REGISTERED = 'cfb-interest-registered'

export const cfbInterestRegistered = (sessionId, attendee) =>
  new CustomEvent(INTEREST_REGISTERED, {
    bubbles: true,
    composed: true,
    detail: { sessionId, attendee, _type: INTEREST_REGISTERED },
  })
```

In `contracts/`, add `events/cfb-interest-registered.example.json`, an `interestRegisteredDetailSchema`, an
`interestRegisteredDetailWith()` builder, and a `requests/` example of the body you send. See
[test.md › A contract](test.md#a-contract).

## 3. Write the publisher

`ui-components/src/cfb-register-interest.js`: a native `<dialog>` and `<form>`, validated by the browser, read
with `FormData`.

```js
import { cfbInterestRegistered } from './interest-events.js'

// Deliberately not imported from session-proposal: capabilities don't share helpers.
function attendeeFrom(name) {
  const initials = name.split(/\s+/).map((part) => part[0]?.toUpperCase() ?? '').join('')
  return { initials, name }
}

export class CfbRegisterInterest extends HTMLElement {
  static elementName = 'cfb-register-interest'

  connectedCallback() {
    this.#render()
    this.addEventListener('submit', this.#onSubmit)
    this.querySelector('.cfb-register-interest__trigger').addEventListener('click', this.#onOpen)
  }

  disconnectedCallback() {
    this.removeEventListener('submit', this.#onSubmit)
    this.querySelector('.cfb-register-interest__trigger')?.removeEventListener('click', this.#onOpen)
  }

  #onOpen = () => this.querySelector('dialog').showModal()

  #onSubmit = (evt) => {
    evt.preventDefault()
    const form = this.querySelector('form')
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }
    const name = new FormData(form).get('name').trim()
    this.dispatchEvent(cfbInterestRegistered(this.dataset.sessionId, attendeeFrom(name)))
    form.reset()
    this.querySelector('dialog').close()
  }

  #render() {
    this.innerHTML = `
      <button type="button" class="cfb-register-interest__trigger" aria-label="Register for this session">+</button>
      <dialog class="cfb-register-interest__dialog" closedby="any">
        <form class="cfb-register-interest__form">
          <label for="cfb-register-name-${this.dataset.sessionId}">Your name</label>
          <input id="cfb-register-name-${this.dataset.sessionId}" name="name" required minlength="2"/>
          <button type="submit">Register</button>
        </form>
      </dialog>`
  }
}
```

Compose it in the card's template next to the avatars, by tag name only:

```js
<div class="cfb-avatars" aria-label="Attendees"> ${avatars.join('')} </div>
<cfb-register-interest data-session-id="${escapeAttr(sessionDetails.id)}"></cfb-register-interest>
```

That one line is the only change to `cfb-session-discovery`. The card does not import the element, the same way
it uses `<cfb-label>` and `<cfb-edit-session-form>`.

## 4. Write the writer

`ui-components/src/backend-api.js` gets the path, in the capability's own seam:

```js
function createInterestApi(http) {
  return {
    // Use the route the backend actually defines; this one is an example.
    registerAttendee(eventId, sessionId, attendee) {
      return http.httpPost(`/api/sessions/${eventId}/${sessionId}/attendees`, attendee)
    },
  }
}
```

`ui-components/src/cfb-registers-interest.js`:

```js
import { INTEREST_REGISTERED } from './interest-events.js'
import { getInterestApi } from './backend-api.js'

export class CfbRegistersInterest extends HTMLElement {
  static elementName = 'cfb-registers-interest'

  connectedCallback() {
    this.addEventListener(INTEREST_REGISTERED, this.#onRegistered)
  }

  disconnectedCallback() {
    this.removeEventListener(INTEREST_REGISTERED, this.#onRegistered)
  }

  #onRegistered = async (e) => {
    const eventId = this.dataset.eventId
    if (!eventId) return
    e.stopPropagation()

    const { sessionId, attendee } = e.detail
    try {
      await getInterestApi().registerAttendee(eventId, sessionId, attendee)
    } catch (err) {
      this.dispatchEvent(new CustomEvent('cfb-write-error', {
        bubbles: true,
        composed: true,
        detail: { writer: 'interest-registration', eventId, error: err.message },
      }))
    }
  }
}
```

It gets `data-event-id` from the orchestrator through the `listens-event-changes` hook class. It does not write
IndexedDB and does not touch the card.

## 5. Wire it into the page

1. Register both elements in the capability's Shell module `run()`, and call `configureInterestApi({ http })` in
   `configure()`.
2. `index.js`: `shell.addModule(new InterestRegistrationModule({ http }))`, and add it to the import map in
   `index.html`.
3. `index.html`: nest the writer so the card's event bubbles through it:

   ```html
   <cfb-updates-sessions class="listens-event-changes" data-event-id="codefreeze-2025">
       <cfb-add-session-form></cfb-add-session-form>
       <cfb-registers-interest class="listens-event-changes" data-event-id="codefreeze-2025">
           <cfb-schedule class="listens-schedule-updates" data-event-id="codefreeze-2025"></cfb-schedule>
       </cfb-registers-interest>
   </cfb-updates-sessions>
   ```

4. CSS for `.cfb-register-interest__*` goes in `cfb-tokens/css/molecules/cfb-register-interest.css`, imported
   from `cfb-tokens/css/styles.css`.

## 6. Check what the server pushes

Look up which WebSocket message your route triggers in
[`../../backend-code/docs/reference-websocket.md`](../../../backend-code/docs/reference-websocket.md).

- `sessionUpdated` with the full session: nothing more to do. Lifecycle translates it, the store element upserts
  it, the board re-renders.
- A new message type: teach `cfb-live-session-updates` to translate it into a lifecycle event, add the event to
  `cfb-session-lifecycle/contracts/`, and handle it in `cfb-session-store-updates`. Keep the translation in
  lifecycle and the store write in discovery.

## 7. Test it

- Publisher: submit with an empty name dispatches nothing (`countEvents`); a valid name dispatches one event whose
  `detail` matches the schema, with the derived initials.
- Writer: with `MockHttpClient`, the event produces the expected call and body (`http.calls`); a 4xx/5xx route
  dispatches `cfb-write-error`; a missing `data-event-id` makes no call.
- Card: renders a `cfb-register-interest` with the session id (the seam), nothing more.
- Contract: example, schema and builder agree.

Recipes: [test.md](test.md).

## 8. Try it in the browser

Run the backend and the app, open the board in two tabs, register in one. Both tabs show the new avatar, and
neither shows it before the push arrives.
