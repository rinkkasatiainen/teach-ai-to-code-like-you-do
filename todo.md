# Teach AI to Code Like You Do — module todo

## Decisions

- **Format:** live, facilitated, in pairs (like `06-io-to-the-boundaries`), structured with Training from the Back of the Room (4Cs).
- **AI tool:** any agent. All output is plain markdown; Encode produces a skill folder.
- **Reference code:** the provided code (`example-app` frontend + `backend-code`).
- **Loop 1 — Reference & Document:** pairs first list what makes the chosen code good (~5 min), THEN let AI document it. Compare: what AI saw that we didn't / what it missed / what neither could articulate.
- **Loop 2 — Experiment → Encode:** feature "register to a session". A `+` button on the session card asks for the participant's name and adds it to the session's attendees. Each run builds **both** the frontend part and the backend endpoint (saves and broadcasts over WebSocket). The run without docs deletes both `docs/` (pair's Loop 1 doc) and `backend-code/docs/` (provided Diátaxis reference); the run with docs reads both. Pairs build the feature twice, **without the doc vs. with the doc**, and both compared to the reference. Then turn the doc into a skill folder (Encode).
- **Loop 3:** homework. Apply the loop elsewhere or to your own codebase.
- **No guide reveal:** the facilitator's guide is not in this repo. Conclusions = gallery of skill rules → back to the Connections list → one commitment.
- **Timeline (~120 min):** Connections 10 · Loop 1 40 (concepts ≤10) · Loop 2 55 (concepts ≤10) · Conclusions 15 · Loop 3 homework.

## Todo

### 1. Code prep
- [x] Point `example-app` at `../backend-code` (README link; port 3001 + event ids already match, no auth header sent)
- [x] Rewrite `backend-code/README.md`; rename `cfb-step-8-be` → `cfb-backend`, `createStep8Backend` → `createBackend`
- [x] Fix backend tests importing `../../step-7-be/...` → 14/14 green
- [x] yarn only: removed both `package-lock.json` files
- [x] App runs end-to-end in the browser (verified by Aki)
- [x] Session card: `+` fits next to `.cfb-avatars` in `cfb-session-card.js`; Edit/Remove dropdown is a pattern to follow
- [x] `attendees` is `[{ initials, name }]`, so the feature must derive initials from the name. PATCH replaces the whole array (racy), which is a good reason for a dedicated endpoint
- [x] `example-app/README.md` reduced to run + test only (architecture write-up is in git history, `5e213a1`; possible input for facilitator notes / guide reveal)
- [x] Backend docs in `backend-code/docs/` (Diátaxis, ≤4 files, ~80 lines each), checked with `ai-writing-failure-modes`
- [x] Malformed URL no longer crashes the backend (400 / WS upgrade refused), test first, 17/17
- [ ] Add the 400 for a malformed URL and the new test count to `backend-code/docs/`

### 2. `getting-started.md` — done
- [x] Own machine per partner, git 2.5+, step 6 tries a `git worktree`
- [x] Node 24 required; `--ignore-engines` documented as the Node 22 fallback
- [x] Branch, install, run backend + tests, serve `example-app`, live update via `curl …/random`
- [x] AI agent check (tool-neutral, read-only prompt; doesn't ask what's *good*, so Loop 1 isn't spoiled)
- [x] Links to `README.md#1-connections` resolve

### 3. `README.md` — all sections written
- [x] Connections (AI-correction framing, revisited in Conclusions)
- [x] Loop 1: concepts (ladder, `images/circle-text.png`, metacognition) + practice (skim `example-app` → own list → AI doc of the frontend in `docs/` → compare + coverage check)
- [x] Loop 2 drafted (concepts, worktrees, two runs, compare with hint questions, encode as skill folder); waiting for Aki's rewrite
- [x] Conclusions drafted (gallery, back to start, commitment); waiting for Aki's review
- [x] Homework drafted (test today's skill with a third run, then the loop on own code); waiting for Aki's review
- [x] Loop 2 builds frontend **and** backend; the attendees endpoint is NOT pre-built, only `backend-code/docs/` is provided
- [x] Loop 2 Encode: pairs turn `docs/` + comparison findings into a skill folder (`skills/<name>/SKILL.md` + references); no third run in session (optional stretch, and the start of Loop 3 homework)
- [x] Loop 2 runs: two `git worktree`s on new branches from HEAD (`../../run-without`, `../../run-with`); run-without deletes `docs/` and `backend-code/docs/` and commits; partner B (has `docs/`) runs with docs
- [x] 4Cs structure + the three loops
- [x] Timeboxed solo / pair prompts (room timings live in facilitator notes)
- [x] Definition of done for the "register to a session" feature
- [x] Homework (Loop 3)
- [x] Review fixes: Encode options A/B, learning outcome for Encode, debrief/gallery log links

### 4. `learning-log.md` — all sections written
- [x] Anchored prompts per loop
- [x] Back-links to the matching README sections

### 5. Supporting artifacts
- [x] Tool-neutral "document this reference" prompt (Loop 1 step 3)
- [ ] Skill folder template for Encode
- [ ] Use `images/circle images.png` (icon version of the loop) somewhere, or delete it
- [x] Shared feature-spec prompt (identical for both runs, behaviour only); partner B adds "Read docs/ first and follow it, both for frontend and backend."

### 6. Facilitator notes
- [x] `facilitator-notes.md` created; README shows timings only for solo/pair breakouts, all other timings live in the notes
- [ ] Where `concept.md` vocabulary lands (tacit/explicit, metacognition, epistemology, Polanyi)
- [x] Timing risks + fallback
- [ ] Expected answers for the Loop 1 coverage check (after the dry run)

### 7. Dry run
- [ ] Do both feature runs (with/without doc); confirm the difference is visible
- [ ] Confirm the timeboxes hold

### 8. Review
- [x] First review with `skills/tbr-workshop` (2026-10-07); fixes applied
- [ ] Move facilitator-only files (`todo.md`, `facilitator-notes.md`, `concept.md`, the PDF) out of the agent's reach before the session
