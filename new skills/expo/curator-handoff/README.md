# Expo — reviewed DB Curator handoff

Official Expo skills analyzed at pinned revision 1223b9b2e3e2081f6728369472601990515d9c58, reviewed on 2026-12-06. Of 22 extracted source candidates, 15 are NEW and seven are ENRICH mappings to previously integrated canonical signals. Seven source TS duplicates were physically removed; all sources and their publication relations target canonical slugs. Existing source TS and tracked JSON inserts for the seven canonicals were updated, not duplicated here.

Source-local staged operations: 58 JSON files: 15 new signal inserts, 13 pinned Expo publication records and 30 citation links. No unregistered set memberships were staged. Both `expo-mobile-engineering-failure-modes` (editorial collection) and `company-expo` (publisher company set) are merely proposals pending separate approval; no existing company-expo set was found in the integration branch. Proposed memberships to both sets are retained in manifest.json for all 22 canonical slugs.

Neither PostgreSQL, the local Git-ignored MCP pending queue, read-only DB preview nor apply were invoked. The local DB Curator must reconcile live catalog publication/slugs, verify schema and get set approval before selecting operations. Actual upstream coverage was 25/25 SKILL.md entrypoints and 13/78 Markdown references (plus one animation recipe); other 65 references remain not fully read.
