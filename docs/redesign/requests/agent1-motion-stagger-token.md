# Agent 1 token request: 40ms reveal stagger

- Requested by: desktop frontend lead (agent 1)
- Status: open
- Needed by: Reveal (effect 9)

## Missing token

The contract sets a 40ms stagger step for detail reveal. There is no stagger
token in `design/tokens/tokens.json` or `tokens.css`.

## Current workaround

Reveal computes the step from the fast motion token:
`calc(var(--lumora-motion-fast) / 3)` = 120ms / 3 = 40ms. The logic constant
`EFFECT_LIMITS.REVEAL_STAGGER_MS` is marked PROVISIONAL.

## Request

Add a dedicated stagger token, for example `--lumora-motion-stagger: 40ms`, to
the shared motion group. This file does not edit any token file.
