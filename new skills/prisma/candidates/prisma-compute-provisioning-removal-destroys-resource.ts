import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
    slug: 'prisma-compute-provisioning-removal-destroys-resource',
    name: 'Prisma Compute Resource Removed Without Data-Retention Plan',
    summary: 'A Prisma Compute deployment removes or renames a previously provisioned data-bearing resource without accounting for the deletion that declarative reconciliation will perform.',
    source: 'ai',
    category: 'RLB',
    areas: ['infrastructure', 'ci-cd', 'database'],
    architectureStyles: [],
    languages: ['typescript', 'javascript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ['prisma'],
    agentEnvironments: [],
    problem: "Prisma Composer uses the root module's provision() declarations as desired deployment state. If a database, bucket or service is removed from module.ts, redeploying can delete the previously managed resource. An apparently harmless refactor or rename of a declaration can therefore be an infrastructure deletion rather than only an application-code change.",
    consequences: 'Data stored in a removed database or bucket may become unavailable or unrecoverable without a valid backup. Dependent services can fail after deployment and downtime can persist until the resource and its data are restored; the impact depends on the resource lifecycle and whether the change targeted production or a disposable stage.',
    detection: 'Review module.ts and Composer module diffs for removed or renamed provision() entries and changed dependencies. Compare the pre-deploy platform resource list with the intended post-deploy module graph; identify attached persistent data and existing backups before applying changes. Trace whether deletion is requested and authorized rather than assuming the removed declaration is dead code. Test a comparable disposable stage instead of performing a destructive production experiment.',
    remediation: "Restore the original provisioning declaration when retention is intended. For a planned removal or replacement, obtain explicit approval, back up and migrate needed data, update consumers, and verify recovery and compatibility on a disposable stage before deploying to production. After rollout, verify that required resources and data remain accessible; do not automatically redeploy a deletion to 'fix' drift.",
    exceptions: 'Intentional teardown of a disposable preview stage or an explicitly approved resource retirement with verified backup or no retention requirement is appropriate. A code-only rename that preserves the same managed identity and resource state is not a deletion; confirm the actual deployment plan.',
    supportingPublications: ['prisma-skill-prisma-compute'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'prisma/skills',
    commit: '8bc720f16102b3acce16e789c027f19b26492e87',
    sourcePaths: [
        'prisma-compute/SKILL.md',
        'prisma-compute/references/deploy-cli-and-ci.md',
        'prisma-compute/references/debug-deploy-failures.md',
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
