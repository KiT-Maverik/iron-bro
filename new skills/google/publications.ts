import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Source-scoped unregistered bibliography: stable slugs and immutable URLs. */
export const googleSkillPublicationSeeds = [
  {
    "slug": "google-skills-api-gateway-backend-security-and-rate-limiting",
    "type": "article",
    "title": "Google Skills: API Gateway Backend Security and Rate Limiting",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-api-gateway-openapi-spec-authoring",
    "type": "article",
    "title": "Google Skills: API Gateway OpenAPI Spec Authoring",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/api-gateway-openapi-spec-authoring/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-gke-unprotected-statefulset",
    "type": "article",
    "title": "Google Skills: GKE Unprotected StatefulSet",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/gke-unprotected-statefulset/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-gke-statefulset-without-probes",
    "type": "article",
    "title": "Google Skills: GKE StatefulSet Without Readiness Probes",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/gke-statefulset-without-probes/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-google-cloud-solution-event-driven-decoupling",
    "type": "article",
    "title": "Google Skills: Event-Driven Decoupling with Pub/Sub",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-google-cloud-solution-multi-agent-security",
    "type": "article",
    "title": "Google Skills: Agent Gateway Multi-Agent Security",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/google-cloud-solution-multi-agent-security/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-agent-platform-eval-flywheel",
    "type": "article",
    "title": "Google Skills: Agent Platform Eval Flywheel",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/agent-platform-eval-flywheel/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-application-integration-troubleshooting",
    "type": "article",
    "title": "Google Skills: Application Integration Troubleshooting",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/cloud/application-integration-troubleshooting/SKILL.md",
    "publisher": "Google"
  },
  {
    "slug": "google-skills-dpop-adoption",
    "type": "article",
    "title": "Google Skills: DPoP Adoption and Identity Security",
    "url": "https://github.com/google/skills/blob/7507b18716900c8487958108079091f1fd7d86c2/skills/identity/dpop-adoption/SKILL.md",
    "publisher": "Google"
  }
] as const satisfies readonly PublicationSeed[];
