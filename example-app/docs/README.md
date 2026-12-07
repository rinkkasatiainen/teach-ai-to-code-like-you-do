# Example app documentation

How the frontend in `example-app/` is built, and how to add code that fits. The backend has its own docs in
[`../../backend-code/docs/`](../../backend-code/docs).

The files follow [Diátaxis](https://diataxis.fr): pick the one that matches what you are doing right now.

| You want to…                                   | Read                                                                     |
|------------------------------------------------|--------------------------------------------------------------------------|
| learn the house style by building one thing    | [tutorials/show-loader-errors.md](tutorials/show-loader-errors.md)       |
| add a button that changes data on the server   | [how-to/add-a-user-action.md](how-to/add-a-user-action.md)               |
| add a new capability folder                    | [how-to/add-a-capability.md](how-to/add-a-capability.md)                 |
| write a test for a component, loader or socket | [how-to/test.md](how-to/test.md)                                         |
| check what may import what                     | [reference/packages.md](reference/packages.md)                           |
| look up an event name, attribute or hook class | [reference/events-and-attributes.md](reference/events-and-attributes.md) |
| check naming, component shape, error handling  | [reference/conventions.md](reference/conventions.md)                     |
| understand why the app is split by capability  | [explanation/capabilities.md](explanation/capabilities.md)               |
| understand how a change reaches the screen     | [explanation/data-flow.md](explanation/data-flow.md)                     |
| understand why the tests are trusted           | [explanation/tests-and-contracts.md](explanation/tests-and-contracts.md) |

The folders are the four Diátaxis kinds: `tutorials/` to learn, `how-to/` for a task, `reference/` to look
something up, `explanation/` to understand why.

## The rules, short

If you read nothing else, follow these. Each one links to where it is explained.

1. Code lives in a **capability** (`cfb-session-<name>/`) or in one of the few libraries. A capability never imports
   another capability. ([packages](reference/packages.md))
2. Components talk through the DOM: **events go up** (bubbling `CustomEvent`), **data or a trigger goes down**
   (`data-*` attributes). No component imports a sibling or a parent. ([data flow](explanation/data-flow.md))
3. One responsibility per element: it renders, **or** it fetches, **or** it writes to storage, **or** it listens
   to a socket. ([conventions](reference/conventions.md))
4. The browser does not update the board after a write. It sends the request and waits for the server's
   WebSocket push. ([data flow](explanation/data-flow.md#the-server-is-the-source-of-truth))
5. Each capability owns its own `backend-api.js` and its own `session-events.js`. The HTTP client is injected by
   `index.js`; no capability imports `cfb-fetch`. ([capabilities](explanation/capabilities.md))
6. All CSS is in `cfb-tokens/`, with BEM class names prefixed `cfb-`. Components write class names, never styles.
7. Tests run in a real browser. Stub the backend with `MockHttpClient` from `cfb-fetch-mocks`, build test data with
   the capability's contract builders, and validate event payloads with `matchSchema`. ([testing](how-to/test.md))

The code does not follow every rule everywhere yet. [Known gaps](reference/conventions.md#known-gaps) lists the places
not to copy.
