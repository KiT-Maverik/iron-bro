import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "substring-scans-used-for-token-search",
  "name": "Full-Text Search Workload Implemented as Repeated Substring Scans",
  "summary": "Word-oriented searches repeatedly scan a large text corpus with leading-wildcard matches rather than an appropriately indexed search representation.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "database",
    "api"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "postgresql"
  ],
  "agentEnvironments": [],
  "problem": "An application repeatedly searches a large corpus for words or ranked documents by scanning text with leading-wildcard LIKE/ILIKE expressions. The query semantics are token retrieval rather than arbitrary substring matching, but no appropriate searchable representation/index is used.",
  "consequences": "Search latency and resource use grow with corpus size, and users lose relevance ranking or language-aware stemming where those are product requirements.",
  "detection": "Examine actual user search semantics, data language, matching SQL, request frequency and EXPLAIN plans. Measure a representative workload; distinguish word/phrase matching from true substring, partial-code or infix matching where tsvector is not equivalent.",
  "exceptions": "Small corpora, prefix-only queries with suitable indexes and deliberate substring search do not require tsvector. Full-text search changes matching semantics and must not be substituted blindly.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "For linguistic search, build a correctly configured tsvector (maintained or generated) with a GIN index and explicit text-search query construction; validate ranking and multilingual behavior against acceptance tests. For genuine substrings, consider pg_trgm with an appropriate index instead."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/advanced-full-text-search.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
