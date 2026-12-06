import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "supabase-privileged-key-shipped-to-client",
  name: "Privileged Supabase API Key Embedded in a Public Client",
  summary: "A Supabase service-role or secret key is distributed in a public client bundle, exposing privileged API capabilities to anyone who obtains it.",
  source: "ai",
  category: "SEC",
  areas: ["frontend","mobile","dependencies"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["supabase"],
  agentEnvironments: [],
  problem: "A Supabase service-role or secret key is loaded by browser or client-mobile code, including through build-time public environment variables. These credentials have privileges beyond a publishable client key and are not protected by frontend application logic.",
  consequences: "Anyone inspecting a bundle, network request or mobile binary can reuse the key to bypass data access controls and access privileged project operations until it is rotated.",
  detection: "Inspect environment variable prefixes, build scripts, frontend source imports, generated assets and outgoing requests for service_role/secret keys. Distinguish publishable/legacy anon keys intended for clients from privileged credentials; never print the full key in a report.",
  remediation: "Move privileged calls behind authenticated backend or Edge Function authorization with minimum required server credentials. Rotate any exposed key, remove it from public build inputs and inspect deployment history; scan built artifacts and verify unprivileged client operations still obey RLS.",
  exceptions: "A publishable key is intentionally public and is not a vulnerability by itself. Server-only secrets are acceptable when deployment boundaries prevent inclusion in client assets.",
  supportingPublications: ["supabase-agent-skill-core"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
