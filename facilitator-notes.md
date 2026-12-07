# Facilitator notes: Teach AI to Code Like You Do

The README shows timings only for breakout work (solo and pairs). All other timings live here.

## Timeline

| Clock | Block                       | Min | You do                                                          | Learners do                               |
|-------|-----------------------------|-----|-----------------------------------------------------------------|-------------------------------------------|
| 0:00  | Connections                 | 10  | Timebox, call pairs to share                                    | Solo 2 + 2 → pair 3 → room 3              |
| 0:10  | Loop 1 concepts             | 10  | Ladder, the loop, metacognition. Two 1-min pair prompts         | Answer the pair prompts                   |
| 0:20  | Loop 1: establish reference | 3   | Short intro to the frontend split                               | Skim `example-app/`, first impression     |
| 0:23  | Loop 1: own list            | 7   | Make sure no one opens the AI yet                               | Solo 3 → pair 4                           |
| 0:30  | Loop 1: AI characterizes    | 8   | Walk around, don't answer for them                              | Run the prompt, read `docs/`              |
| 0:38  | Loop 1: compare             | 7   | Point at the coverage check                                     | Table + coverage check                    |
| 0:45  | Loop 1 debrief              | 3   | One sentence per pair: hardest thing to put into words         |                                           |
| 0:48  | Buffer                      | 2   |                                                                 |                                           |
| 0:50  | Loop 2 concepts             | 10  | Control run, tacit shows up in the compare, what a skill is     | Predict, in pairs 2                       |
| 1:00  | Loop 2: worktrees           | 3   | Help with `git worktree` and `yarn install`                     | Two worktrees, one per partner            |
| 1:03  | Loop 2: two runs            | 12  | Remind them not to help the agent                               | Same prompt, in parallel                  |
| 1:15  | Loop 2: compare             | 12  | Push for written sentences, not just talk                       | Both diffs vs the reference               |
| 1:27  | Loop 2: encode              | 10  | Check rules trace back to doc or sentences                      | Skill folder                              |
| 1:37  | Loop 2 debrief              | 3   | One sentence per pair: what the doc changed and missed          |                                           |
| 1:40  | Buffer                      | 5   |                                                                 |                                           |
| 1:45  | Conclusions: gallery        | 7   | Collect 3 rules per pair; silent read, then one question        | Post rules, read others                   |
| 1:52  | Conclusions: back to start  | 4   | Solo 2, then two or three people share                          | Revisit the Connections list              |
| 1:56  | Conclusions: commitment     | 4   | Solo 1, then one sentence each (go round fast)                  | One commitment                            |
| 2:00  | End                         |     |                                                                 |                                           |

## Where the theory lands

| Concept / vocabulary            | Lands in        | As                                                       |
|---------------------------------|-----------------|----------------------------------------------------------|
| Tacit knowledge, Polanyi        | Loop 1 concepts | "We know more than we can tell" + the ladder pair prompt |
| Metacognition                   | Loop 1 concepts | Pair prompt on the two questions                         |
| Epistemology                    | _To decide_     |                                                          |

## Expected answers and misconceptions

- Loop 1 coverage check (contract testing, builders, stubbing backend calls, testing the orchestrator, testing error
  handling): _what you expect, and why these five. Fill in after the dry run._

## Timing risks and fallback scope

Known risks:

- **Loop 2 runs (12 min).** Each agent builds the frontend and the backend endpoint, with tests. That may not fit. If
  the dry run shows it doesn't, move to 15 min and take the 3 min from the Loop 2 buffer (5 → 2).
- **Setup.** Each worktree needs its own `yarn install` in `example-app/` and `backend-code/`. `getting-started.md`
  step 6 has pairs try `git worktree` before the session.
- **Partner B must have `docs/`.** If the pair wrote the Loop 1 docs on partner A's machine, they swap roles or push and
  pull first.

Cut in this order if behind:

1. The optional stretch (third run with the skill)
2. Shorten Encode: pairs list the rules in the learning log; building the skill folder moves to homework
3. Shorten the runs to ~8 min; commit whatever exists

Never cut: Connections, the without-doc run (the control), back to the Connections list in Conclusions.

## Materials

- [ ] `getting-started.md` sent at least 2 days before
- [ ] Backend docs in `backend-code/docs/` up to date and committed; the attendees endpoint does **not** exist
- [ ] Gallery space (wall / shared doc) for the skill rules
- [ ] Dry run done; timeboxes held

## Dry-run notes

- _None yet._
