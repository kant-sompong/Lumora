# Agent 1 token request: hover trailer intent delay

- Requested by: desktop frontend lead (agent 1)
- Status: open
- Needed by: HoverTrailer (effect 6, logic only in Phase 1)

## Missing token

The contract sets a 500ms hover intent delay before the trailer plays. There is
no hover-intent or trailer-delay token in `design/tokens/tokens.json` or
`tokens.css`.

## Current workaround

The delay is a logic constant, `EFFECT_LIMITS.HOVER_TRAILER_INTENT_MS` = 500,
marked PROVISIONAL in `lumora/desktop/src/lib/effects/constants.ts`. It
controls a JavaScript timer, not a CSS animation, so no CSS duration is
hardcoded.

## Request

Add a dedicated motion token, for example `--lumora-motion-intent: 500ms`, to
the shared motion group. This file does not edit any token file.
