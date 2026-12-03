# Agent-oriented site entry and navigation

**Status:** Discussed feature; design not approved
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

An AI coding agent should not need to parse a long human HTML page or load all 177 signals to locate the few applicable to its task. Agent-oriented navigation was proposed alongside human pages.

## Intended behavior

- Expose an /agents-style landing page explaining supported machine-readable resources, compact indexes, selection and reporting semantics.
- Give examples for selecting one category, one signal, or a bounded top-N list.
- Explain that results are review hints and that the agent must inspect actual project evidence and valid exceptions.
- Support progressive retrieval: initial index with ID, title, summary and facets; full signal only on request.

## Acceptance criteria if authorized

- An agent can discover the correct entrypoint and obtain relevant signal content without loading unrelated categories.
- The page contains no fake API routes; links point to actually implemented resources once those exist.
- Agent-oriented access is not a separate editable source of truth.

## Open decisions and cautions

- Whether /agents is HTML, Markdown, JSON, or content-negotiated is open.
- Do not conflate a dedicated agent page with an MCP server; they are separate optional integrations.

## Related ideas

- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [09-generated-indices-bundles-and-versions.md](./09-generated-indices-bundles-and-versions.md)
- [11-llms-txt-discovery.md](./11-llms-txt-discovery.md)
