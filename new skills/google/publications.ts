import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Google skill references: one canonical, commit-pinned URL per distinct source skill. */
export const googleSkillPublicationSeeds = [
  {
    "slug": "google-skill-gateway",
    "type": "article",
    "title": "Google Skills: api gateway backend security and rate limiting",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-openapi",
    "type": "article",
    "title": "Google Skills: api gateway openapi spec authoring",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/api-gateway-openapi-spec-authoring/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-pdb",
    "type": "article",
    "title": "Google Skills: gke unprotected statefulset",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/gke-unprotected-statefulset/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-readiness",
    "type": "article",
    "title": "Google Skills: gke statefulset without probes",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/gke-statefulset-without-probes/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-events",
    "type": "article",
    "title": "Google Skills: google cloud solution event driven decoupling",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-agentsecurity",
    "type": "article",
    "title": "Google Skills: google cloud solution multi agent security",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/google-cloud-solution-multi-agent-security/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-evals",
    "type": "article",
    "title": "Google Skills: agent platform eval flywheel",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/agent-platform-eval-flywheel/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-integration",
    "type": "article",
    "title": "Google Skills: application integration troubleshooting",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/application-integration-troubleshooting/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skill-dpop",
    "type": "article",
    "title": "Google Skills: dpop adoption",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/identity/dpop-adoption/SKILL.md",
    "publisher": "Google"
  }
] as const satisfies readonly PublicationSeed[];
