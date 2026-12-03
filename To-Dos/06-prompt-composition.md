# Context-aware prompt composition and bounded review scope

**Status:** Discussed architectural option
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

A category may contain many signals, whereas a targeted user request often needs only a limited subset. One enormous universal prompt is likely to waste context and obscure actionable checks.

## Intended behavior

- Support explicit selection of IDs, categories, technology facets and bounded Top N scopes.
- Produce coherent instructions for independent investigation: relevant evidence, applicability checks, exceptions and user-owned decisions.
- Track which IDs and catalog version were included so prompts and optional outcomes can be reconciled.
- Avoid duplicating extensive human-oriented explanatory prose where compact review contracts suffice.
- Separate neutral review evidence from previous agents' subjective 85%-style scores to reduce anchoring during independent reviews.

## Acceptance criteria if authorized

- Prompt generation fails transparently when a selected ID does not exist or is unsupported, rather than silently substituting a different signal.
- An agent can distinguish selected, actually checked and not checked signals.
- The composed instruction does not require a specific AI provider, proprietary model or server-side LLM.

## Open decisions and cautions

- How large a bundle is optimal and whether to expose prompt templates or generated text were not decided.
- Do not create a second independently maintained copy of each signal.

## Related ideas

- [05-copy-review-prompts.md](./05-copy-review-prompts.md)
- [09-generated-indices-bundles-and-versions.md](./09-generated-indices-bundles-and-versions.md)
- [13-review-sessions-and-reviewid.md](./13-review-sessions-and-reviewid.md)
