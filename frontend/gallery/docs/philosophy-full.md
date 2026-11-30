# AI Framework Philosophy

This repository uses an AI framework with two complementary parts:

- `docs/` is the long-lived, static knowledge base for framework memory, generated artifacts, and human-readable documentation.
- `src/mcp/` is the dynamic execution layer that provides tools, instruction assembly, and automated context delivery.

## Core principle

Automate with scripts everything that does not require model reasoning.

The framework should shift repetitive and deterministic work from the agent to MCP tools:

- collect and pre-structure context,
- deliver task-relevant instructions,
- provide deterministic lookup and summaries,
- reduce exploratory file scanning when scripted extraction is sufficient.

This improves both speed and reliability:

- the agent spends more budget on reasoning and decisions,
- scripted outputs reduce avoidable mistakes from manual search steps.

## Instruction model

Instructions are structured as:

- context blocks (task-relevant facts),
- policy sets,
- rules with optional sub-rules.

The agent always works under instruction inheritance:

1. Global instruction (session baseline).
2. One activity instruction selected for the current task.

Activity instructions must extend and refine Global, never contradict it.

## Intended operating style

Instruction design should provide as much relevant information as possible for a concrete task, minimizing ad-hoc searches and one-off script calls whenever MCP can provide deterministic context in advance.
