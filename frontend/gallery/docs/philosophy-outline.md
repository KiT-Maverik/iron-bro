# AI Framework Philosophy (Outline)

- The framework has two complementary layers: `docs/` for long-lived knowledge and generated framework artifacts, and `src/mcp/` for dynamic execution.
- Core principle: automate deterministic work with scripts and MCP tools; keep model effort for reasoning and decisions.
- MCP should pre-structure context, provide deterministic lookups/summaries, and reduce ad-hoc file exploration.
- Instructions are built from contexts and policy sets with rule/sub-rule structure.
- Instruction inheritance is mandatory: Global baseline plus one activity instruction that extends (never contradicts) Global.
- Operating style favors task-relevant, pre-composed context over one-off manual searches.
