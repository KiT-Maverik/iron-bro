import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "security-threat-model-omits-runtime-trust-boundary",
  name: "Security Threat Model Omits a Runtime Trust Boundary",
  summary: "A system threat model leaves out a real runtime entry point or data-flow boundary, so the associated abuse path and controls are never assessed.",
  source: "ai",
  category: "SEC",
  areas: ["backend","api","infrastructure"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A threat model drawn from architecture diagrams can miss actual HTTP endpoints, webhook callbacks, background consumers, admin interfaces, agent tool invocations, or a transition from untrusted input into privileged code. It may also treat build-time and test components as production attack surfaces or assume authentication/encryption properties without checking deployment configuration. The defect is a mismatch between real deployed data flow and the modeled boundaries, not a requirement to enumerate every theoretical attack.",
  consequences: "Relevant authorization, validation, isolation, rate-limit, or audit requirements can remain unexamined at the omitted edge. Security review may prioritize the wrong components and leave a feasible cross-trust-boundary action without proportionate mitigation, especially where internet exposure or tenant boundaries are misunderstood.",
  detection: "Establish the actual runtime/deployment scope using routes, worker subscriptions, data stores, network policies, secrets/config, and infrastructure definitions. Trace input sources to sensitive actions and record the source and destination principals, protocols, authentication, authorization, validation, and persistence at each meaningful trust edge. Compare with the existing model and identify an omitted live edge plus plausible attacker capability; distinguish CI/dev-only paths and non-production examples. Confirm assumptions about exposure and user roles with owners.",
  recommendations: "Update the component/entry-point inventory and data-flow diagram, document the missing trust boundary and realistic abuse scenario, and prioritize it by impact and preconditions. Add or verify the necessary control at the concrete enforcement location, such as resource-scoped authorization or input validation. Review implementation/tests or architecture controls for that path and update the model when deployment changes.",
  exceptions: "A deliberately bounded model of a single feature need not include unrelated services; an offline or internal-only surface may still be legitimate when its threat assumptions are explicit. Hypothetical boundaries without an executable path should be labeled assumptions, not asserted defects.",
  supportingPublications: ["openai-skill-security-threat-model"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/security-threat-model/SKILL.md","skills/.curated/security-threat-model/references/security-controls-and-assets.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
