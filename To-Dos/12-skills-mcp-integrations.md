# Optional Skills and MCP agent integrations

**Status:** Explored integration pathways; none selected
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

Some agents can use reusable Skills or MCP connectors to load and apply Iron Bro signals. Integrations should improve developer workflows without forcing another service or paid API requirement.

## Intended behavior

- Consider a lightweight Skill that fetches selected signals, applies evidence/exception checks and produces an actionable review report.
- Explore optional MCP tools for listing categories, retrieving a signal, selecting a scope and, with explicit permission, reporting results.
- Keep a simple copy-and-paste prompt and HTTP read API viable for agents without plugins or MCP support.
- Load only tools relevant to the current task; avoid presenting a long eagerly loaded tool list as a benefit.
- Ensure no connector can transmit private code or write external reports without permission.

## Acceptance criteria if approved

- A user can review code without installing any connector.
- Skill and API outputs refer to canonical versioned signal definitions.
- Any write-capable integration respects a clear consent boundary and least privilege.

## Open decisions and cautions

- No specific platform provider, packaging standard or monetization scheme was chosen.
- Whether an SDK, reusable text Skill or MCP endpoint is worth maintaining depends on adoption evidence.

## Related ideas

- [05-copy-review-prompts.md](./05-copy-review-prompts.md)
- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [17-consent-privacy-and-minimization.md](./17-consent-privacy-and-minimization.md)
