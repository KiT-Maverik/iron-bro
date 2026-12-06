import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Version-pinned source documents; no DB registration or author attribution. */
export const supabasePublicationSeeds = [
  {
    "slug": "supabase-agent-skill-core",
    "type": "article",
    "title": "Supabase Agent Skills — Supabase",
    "url": "https://github.com/supabase/agent-skills/blob/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase/SKILL.md",
    "year": 2026,
    "publisher": "Supabase"
  },
  {
    "slug": "supabase-agent-skill-postgres-best-practices",
    "type": "article",
    "title": "Supabase Agent Skills — PostgreSQL Best Practices",
    "url": "https://github.com/supabase/agent-skills/blob/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase-postgres-best-practices/SKILL.md",
    "year": 2026,
    "publisher": "Supabase"
  }
] as const satisfies readonly PublicationSeed[];
