# OpenAI skills — operator handoff

The second DB Curator agent should start with [operator instructions](../../../tools/db-curator/handoffs/openai/README.md) and [per-candidate review manifest](../../../tools/db-curator/handoffs/openai/manifest.json).

The isolated `tools/db-curator/handoffs/openai/pending/` directory holds 52 **provisional** schema-shaped operations for 14 source candidates, 10 publications and their 28 links. It is NOT the active MCP queue. All 14 decisions are HOLD until the local agent resolves canonical PostgreSQL duplicates and filters/remaps the proposed files. No database mutation is authorized here.
