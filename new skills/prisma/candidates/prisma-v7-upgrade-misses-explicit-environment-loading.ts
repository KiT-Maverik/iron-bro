import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "prisma-v7-upgrade-misses-explicit-environment-loading",
  "name": "Prisma 7 Upgrade Assumes Automatic Environment Loading",
  "summary": "A Prisma ORM 6-to-7 migration retains startup or CLI code that depends on older implicit .env loading instead of explicitly supplying datasource variables.",
  "category": "RLB",
  "areas": [
    "backend",
    "ci-cd",
    "database"
  ],
  "problem": "Prisma ORM 7 moved datasource configuration to prisma.config.ts and no longer implicitly loads .env files in the same way as v6. A migration that leaves DATABASE_URL undefined, or loads the wrong environment file, can break migrations and client adapter initialization.",
  "consequences": "Applications and deploy jobs can fail to connect or accidentally target an unexpected database if a fallback URL is used. The failure is environment-specific: one developer's auto-loading runtime may mask a broken production job.",
  "detection": "Inspect prisma.config.ts, process startup, CLI scripts and CI environment injection for the actual Prisma major version and loading order. Reproduce config validation and a read-only connection in a clean environment without shell-exported secrets; verify which DATABASE_URL is resolved without printing credentials. Do not flag Bun or CI setups that already supply variables correctly.",
  "remediation": "Configure version-appropriate explicit environment loading (such as dotenv/config) or inject variables from the deployment environment before Prisma config/client creation; keep credentials out of logs. Test generate, migration status and a read-only query in local and CI-like environments, ensuring expected database target.",
  "exceptions": "Prisma 6 legacy projects, runtimes that automatically load the relevant env file, and CI systems that explicitly inject valid environment variables may require no dotenv import. Confirm actual version and runtime before reporting.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "prisma"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-upgrade-v7"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-upgrade-v7/SKILL.md",
    "prisma-upgrade-v7/references/env-variables.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
