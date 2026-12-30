# Agent 1 token request: modal scrim blur radius

- Requested by: desktop frontend lead (agent 1)
- Status: open
- Needed by: Modal (effect 10) scrim backdrop blur

## Missing token

`design/tokens/tokens.json` and `tokens.css` have no blur-radius token for the
single `backdrop-filter` layer that the contract allows.

## Current workaround

The scrim uses `backdrop-filter: blur(var(--lumora-layout-space2))` (the 2px
layout spacing token). That keeps token consumption intact but reuses a spacing
token for a blur radius.

## Request

Add a dedicated motion/visual token, for example `--lumora-motion-blur-scrim`
or `--lumora-scrim-blur-radius`. This file does not edit any token file.
