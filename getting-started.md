# Getting started: Teach AI to Code Like You Do

Run these steps once, **before** the session ([Connections](./README.md#1-connections)).

The code lives in two folders:

- [`./backend-code/`](./backend-code/): a small Node backend (HTTP + WebSocket)
- [`./example-app/`](./example-app/): the conference board, vanilla web components, no build step

All commands below start from this folder (`teach-ai-to-code-like-you-do/`).

You need **Node 24+**, **yarn** (classic, 1.x), **git 2.23+** (for `git switch`) and **an AI coding agent** of your
choice. You work in pairs throughout, and each partner needs their own machine and agent.

## 0. Make a branch

Make a branch in the repo, only for you. You'll compare your work with others later, so commit often.

```bash
git switch -c teach-ai/<your-name>
```

## 1. Install

```bash
cd backend-code
yarn install

cd ../example-app
yarn install
```

> **On Node 22?** `yarn install` in `example-app` stops with *"The engine "node" is incompatible"*. Switch to Node 24
> (`nvm use 24`), or run `yarn install --ignore-engines`.

## 2. Run the tests

```bash
cd backend-code
yarn test
```

```bash
cd example-app
yarn test
```

All tests should be **green** before you start. If anything is red, fix the install first. The session depends on a
known-good start.

## 3. Run the app

You need two terminals.

**Terminal 1, backend:**

```bash
cd backend-code
yarn start
```

Expect `cfb-backend listening on http://localhost:3001`.

**Terminal 2, frontend:**

```bash
cd example-app
yarn start
```

Open `http://localhost:8080/index.html`. Expect the CodeFreeze board with sessions on it.

## 4. Try it

With both running, simulate a colleague adding a session from a **third** terminal:

```bash
curl -X POST http://localhost:3001/demo/random-session/codefreeze-2025
```

Expect `201` and the new session as JSON, and the new session to **appear on the board without a reload** (that's the
WebSocket).

## 5. Check your AI agent

Open your agent (Claude Code, Copilot, Cursor, Codex, …) at the root of **this** folder (`teach-ai-to-code-like-you-do/`)
and ask:

> *"List the HTTP routes the backend in `backend-code/` exposes. Don't change any files."*

Expect it to read the code and list the session and schedule routes (and the demo route `POST /demo/random-session/:eventId`). If it can't see the
files, fix the agent's workspace before the session. Every exercise depends on the agent reading this code.

## 6. Try a branch

You make per-exercise branches during the session (starting with the cold baseline in Connections). Check that
`git switch` works, then clean up:

```bash
git switch -c try-branch
git switch -
git branch -D try-branch
```

Expect no errors. If `git switch` is unknown, update git.

---

[back to the exercise →](./README.md)
