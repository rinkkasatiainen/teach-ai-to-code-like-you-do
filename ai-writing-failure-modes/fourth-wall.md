# Fourth-wall check

A **fourth-wall break** is when something meant to stand on its own (a doc, a
README, a `CLAUDE.md`, a code comment, a commit message) instead addresses the
conversation that produced it. The reader meets the artifact fresh, with no
memory of the request behind it, so any sentence aimed at the asker is noise.

(In theater the audience-facing wall is the *fourth* wall. The idea is the same:
don't speak to the audience through work that's supposed to stand alone.)

To check a text for fourth-wall breaks:

1. Flag every sentence written to the asker, or about the exchange that produced the text, rather than to the artifact's real reader.
2. Flag meta-narration about the artifact itself or how it was produced.
3. Rewrite each from the reader's point of view, or delete it if it carries no standalone meaning. Keep the actual content intact.

## Tells

- Recaps of the request: "As requested…", "Here's the file you asked for…"
- Meta about the file: "This doc holds only the essentials.", "(every session)"
- Process narration: "I've now added…", "Note: not auto-loaded."
- Second person aimed at the asker, not the reader: "you wanted X, so…"

## Small examples

Each line pairs a wall-breaking original with the reader-facing rewrite (→):

- `## Must-know rules (every session)` → `## Core rules`
- `This file holds only what every session must know.` → cut it; just state the rules
- `## Docs index (NOT auto-loaded into context)` → `## Docs index (read on demand)`
- `# Xcel AI Portal: brain` → `# Xcel AI Portal`
- `// As you asked, loop over the users here` → `// Active users only` (or cut)
- commit: `Add the saves table you wanted` → commit: `Add saves table`

Rule of thumb: if a line only makes sense to someone who saw the request, it
doesn't belong in the artifact.
