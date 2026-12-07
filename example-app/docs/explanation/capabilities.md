# Why the app is split by capability

Open `example-app/` and you won't find `components/`, `services/` and `utils/`. You find `cfb-session-discovery/`,
`cfb-session-proposal/` and four more folders, each named after something the conference board lets people do.
That is the main structural decision in the code, and most of the other rules follow from it.

## A capability is something the business can do

A business capability is a stable answer to "what does this product let people do?", stated in the domain's words.
For the board: participants **discover** sessions, propose and edit them (**proposal**), the facilitator sets up the
event (**scheduling**), everyone sees changes as they happen (**lifecycle**), sessions get labels and formats
(**categorization**), and something keeps the board consistent (**board administration**).

Those answers change much more slowly than screens or frameworks. A folder per capability means a change to "how
proposals work" lands in one folder, and the person who owns proposals owns that folder. A folder per technical
layer would spread the same change over `components/`, `api/`, `store/` and `events/`.

The source of this thinking is the Modern Service Guide: understand users first, carve the domain into
capabilities, and integrate them through explicit contracts. This app is the frontend side of that.

## Capabilities don't import each other

Nothing in `cfb-session-proposal/` imports from `cfb-session-discovery/`, even though proposal edits the sessions
discovery shows. They cooperate in three ways only:

- **The DOM.** The card (discovery) dispatches `cfb-session-removed`; it bubbles to `cfb-updates-sessions`
  (proposal). Neither knows the other's class. The nesting in `index.html` decides who hears whom.
- **Composed elements.** The card writes `<cfb-label data-label="Testing">`. Categorization registered that element
  at startup and decides the colour. The card never imports a colour helper.
- **The backend.** Proposal writes; the server pushes; lifecycle hears the push; discovery stores it.

If capability A imported B, A could no longer be tested, released or replaced without B, and B's internals would
become A's API by accident. Keeping the imports at zero keeps that from happening, and it is easy to check with
`grep`.

## No shared kernel

The usual reaction to two capabilities needing the same thing is a `shared/` folder. This codebase refuses it. A
shared module is the one place every capability depends on, so it collects everything and nobody owns it.

What happens instead:

- **Duplicate small things on purpose.** Every capability that calls HTTP has its own 30-line `backend-api.js`.
  Discovery, proposal and lifecycle each define their own `cfb-session-updated` payload. The tag schema is written
  out in three `contracts/` packages.
- **A helper that two capabilities want is a missing element.** Label colours used to be a helper. Now it is
  `<cfb-label>` in categorization, and the card and the forms compose it in HTML.
- **The event name is shared, the shape isn't.** Proposal's `cfb-session-updated` carries a flat session as the
  user typed it. Lifecycle's carries `{ eventId, session }` as the server sent it. They travel in different
  subtrees of the DOM and never reach the same handler.

There are two allowed libraries, and both carry no domain knowledge: `cfb-design-system` (a tag, a menu, a flip
card) and `cfb-tokens` (all CSS). A tag pill does not know what a session is.

## Infrastructure is injected

All three HTTP-calling capabilities need the same thing: a client with the backend's base URL and auth header.
That client is `cfb-fetch`, and no capability imports it. `index.js` builds one client and passes it to each Shell
module:

```js
const http = createAuthorizedHttpClient({ baseUrl: backendUrl, getToken: … })
shell.addModule(new SessionDiscoveryModule({ http }))
shell.addModule(new SessionProposalModule({ http }))
```

A capability depends only on the shape `{ httpGet, httpPut, … }`. Because of that, tests can hand it
`MockHttpClient` with no import-map tricks, and there is exactly one client in the page because `index.js` built
one. A peer dependency on `cfb-fetch` would leave that to the package manager.

`cfb-shell` runs the modules through `configure → activate → run`. Capabilities wire their backend seam in
`configure()` and register elements in `run()`, so every API is ready before any element connects.

## Frontend and backend in the same capability

In a full product, a capability spans both platforms. Session proposal has a browser half (the forms, the
writer element) and a server half (the endpoints that store a proposed session). The two halves agree on a wire
format, and the people who change one usually change the other.

So in a real codebase the capability folder holds both, next to each other:

```text
cfb-session-proposal/
├── package.json         a workspace root for this capability only
├── contracts/           the wire shapes; depends on nothing; used by both halves
├── ui-components/       browser half (what you see here)
└── service/             server half: core + one delivery package per host
```

`contracts/` then becomes the seam between the halves. The backend records real responses into it, and the
frontend tests its builders against those recordings. Neither half imports the other.

That needs a per-capability npm workspace: each capability is its own workspace root, the halves link to the local
`contracts` by package name, and version ranges must match the local versions or npm silently installs an old copy
from the registry. Shared infrastructure (`cfb-fetch`, `cfb-testing-utils`) stays outside and is installed as a
published version. The Modern Guides cover the setup in *capability-workspaces* and *cross-platform-capability*.

This repo does not do that. `backend-code/` is a single Node app with all routes in one server, and the
`contracts/` folders here are frontend-only, with hand-written examples. That keeps the training setup to two
`yarn install`s. It also means drift between the halves is possible, and has happened: see the `day` and
`sessionFormat` rows in [known gaps](../reference/conventions.md#known-gaps).

When you add a feature that spans both, keep the split in mind anyway: decide which capability owns it, put the
frontend half in that capability's folder, and keep the wire shape in that capability's `contracts/`.

## Choosing where new code goes

Ask which thing-the-business-does the code serves, in the domain's words.

- Registering a participant for a session is something attendees do, and none of today's capabilities is about
  that. The service guide's capability map calls it **Interest Registration**: who intends to attend a session.
  (Conference Registration is something else, the event-wide roster.) That points at a new capability, such as
  `cfb-interest-registration`, rather than another element in proposal or discovery. Discovery still owns the card
  and the read model, so the new capability composes into the card through the DOM. See
  [how to add a capability](../how-to/add-a-capability.md).
- Showing more on the card is discovery, because discovery owns the card and the read model.
- A new label or format is categorization.
- A new coordination rule ("refresh X when Y finishes") is board administration.

If the code would need to import from two capabilities, it belongs to neither as written. Find the DOM event or
element that lets it depend on none.
