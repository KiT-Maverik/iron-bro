import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-instance-roles-assigned-to-shared-blueprint",
    name: "Agent Instance Roles Assigned to Shared Blueprint",
    summary: "Several Entra Agent ID instances rely on permissions granted to their shared blueprint principal rather than individualized role or delegated grants.",
    source: "ai",
    category: "SEC",
    areas: ["infrastructure","agent-workflows"],
    architectureStyles: ["microservices"],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Entra Agent ID separates the Blueprint application and principal from the per-instance Agent Identity. Application appRoleAssignments and delegated oauth2PermissionGrants are attached to each Agent Identity so distinct agents can carry distinct scopes and audit trails. Granting broad rights to a shared blueprint principal instead of the intended instances can defeat isolation or leave agents unauthorized.",
    consequences: "Overprivileged agent actions can become attributable to the wrong shared identity, and agents may fail with 403 despite seemingly successful blueprint configuration. Auditors cannot reliably distinguish what each agent instance was permitted to do.",
    detection: "Inspect identity provisioning scripts, Microsoft Graph appRoleAssignments, oauth2PermissionGrants and runtime token subject claims for two differently scoped agents. Establish which principal receives the grant, which token is sent downstream and whether the downstream API enforces the actual agent identity. Compare permission matrices with intended tasks.",
    remediation: "Assign minimal application and delegated grants to each Agent Identity and use the documented Blueprint credential and per-instance token exchange. Reconcile obsolete shared grants after confirming replacements, check token claims and access denial between agent roles, and test a least-privileged instance against a restricted endpoint.",
    exceptions: "A non-agent conventional app registration may legitimately authorize its own service principal. Blueprint credentials remain attached to the Blueprint by design; the signal concerns downstream resource grants, not placement of bootstrap credentials.",
    supportingPublications: ["microsoft-skill-entra-agent-id"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-skills/skills/entra-agent-id/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
