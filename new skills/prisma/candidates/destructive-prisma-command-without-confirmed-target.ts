import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
    slug: 'destructive-prisma-command-without-confirmed-target',
    name: 'Destructive Database Command Run Without Target Verification and Consent',
    summary: 'An automated database workflow executes a reset or accepts data loss without verifying the database target and obtaining explicit, action-specific approval.',
    category: 'RLB',
    areas: ['database', 'agent-workflows'],
    problem: 'Prisma migrate reset and db push with --force-reset or --accept-data-loss can delete schema objects or records. An agent may be able to invoke a command in a shell even when a database URL points somewhere different from the intended disposable environment; a force flag or historical approval does not establish current authorization.',
    consequences: 'An incorrectly targeted reset can irreversibly remove staging or production data, and an accepted destructive schema change can silently discard valuable columns or rows. Backups may reduce loss but do not make unauthorized execution safe.',
    detection: 'Inspect shell scripts, CI workflows, agent runbooks and command invocations for migrate reset, db push --force-reset and --accept-data-loss. Trace the effective datasource URL/config and environment at the point of invocation without exposing credentials, check what will be deleted, and verify a recorded, current human approval for that specific action. Distinguish approved resets of explicitly disposable databases from unapproved destructive operations.',
    remediation: "Before execution, resolve and display a non-secret identifier of the actual database/environment, summarize the data and objects at risk, ensure appropriate backup/recovery steps, and obtain explicit consent for the precise operation. Respect Prisma's AI consent checkpoint; never synthesize consent text or conceal agent detection. Prefer non-destructive migration/repair paths and verify the resulting database state.",
    exceptions: 'A genuinely disposable, isolated test database may be automatically recreated under an established and explicitly scoped policy; still validate its identity. Non-destructive commands and read-only inspection do not meet this signal.',
    source: 'ai',
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ['prisma'],
    agentEnvironments: [],
    supportingPublications: ['prisma-skill-prisma-cli'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'prisma/skills',
    commit: '8bc720f16102b3acce16e789c027f19b26492e87',
    sourcePaths: [
        'prisma-cli/SKILL.md',
        'prisma-cli/references/agent-safety.md',
        'prisma-cli/references/migrate-reset.md',
        'prisma-cli/references/db-push.md',
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
