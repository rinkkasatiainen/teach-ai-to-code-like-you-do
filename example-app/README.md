# CodeFreeze Board — Example App

A conference board: browse, add, edit and remove sessions, with live updates from the backend. Vanilla web
components, no build step.

Everything else — what to look at and why — is in the workshop material, not here.

## Run it

Start the backend first (HTTP + WebSocket on `http://localhost:3001`), see [`../backend-code/`](../backend-code):

```bash
cd ../backend-code
yarn install
yarn start
```

Then, from this folder:

```bash
npx http-server . -o -c-1
# open http://localhost:8080/index.html
```

No install or build is needed to run the app in the browser. The backend URL is read from
`<meta name="backend-url">` in `index.html`.

To see a live update, add a random session from another terminal:

```bash
curl -X POST http://localhost:3001/demo/random-session/codefreeze-2025
```

## Run the tests

```bash
yarn install
yarn test
```

`yarn test` runs the tests of every package (each `cfb-*` folder) in a headless browser. To run one package only,
e.g. while working on it:

```bash
cd cfb-session-discovery/ui-components
yarn test         # once
yarn test:watch   # re-run on change
```
