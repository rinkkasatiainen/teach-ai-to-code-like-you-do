# cfb-session-categorization — contracts

The **wire contracts** Session Categorization owns — the two classification
vocabularies a session is described by:

- `vocabulary/known-labels.example.json` — the topic-label → colour-token
  vocabulary (which colour token means "Frontend", "Testing", …), rendered by
  `<cfb-label>`.
- `vocabulary/known-formats.example.json` — the session-format vocabulary
  (Talk / Workshop / Keynote / Lightning Talk, each with its emoji), offered by
  the `<cfb-session-format>` picker.

Nobody imports these vocabularies in code — other capabilities compose
`<cfb-label>` / `<cfb-session-format>` in the DOM and pass a `data-label` or read
the picker's value. These files exist so a contract test can pin the vocabularies
the capability guarantees, and so a consumer test can assert the labels/formats it
sends are ones categorization knows.

## Note on colour — a colour *token*, not a value

`known-labels` maps a label to a **colour token** (`green`, `red`, …), never to a
hex value. That token is the boundary between three layers:

- **Categorization (here):** label → colour token — a domain decision.
- **Design system (`<cfb-tag>`):** renders a pill from a colour token.
- **Design tokens (`cfb-tokens/…/cfb-tag.css`):** what the token *is* (`#hex`).

So "Frontend is green" lives here; "green is `#389e0d`" lives in `cfb-tokens`.
