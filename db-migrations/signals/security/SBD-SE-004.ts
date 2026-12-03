import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/SBD-SE-004.md, not a verified production incident. */
const signal = {
    slug: 'security-privileged-maintenance-operations-bypass-versioned-domain-controls',
    name: 'Privileged Maintenance Operations Bypass Versioned Domain Controls',
    summary:
        'Ad hoc privileged scripts and direct data edits are not maintained with the domain rules and deployment contracts they can bypass.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['tooling', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Recurring administrative operations such as bulk imports, cleanup, replays or account repairs are executed through hand-maintained SQL/shell fragments or unrestricted database/host access outside the versioned application lifecycle. The scripts can lag behind database migrations, skip domain validation, or perform broader writes than the task warrants. The problem is an **uncontrolled consequential maintenance path**, not simply SSH, a SQL console or a separately deployed admin tool.',
    consequences:
        '- Old maintenance commands corrupt data when schema and business invariants evolve.\n- Overprivileged credentials can change unrelated records or bypass authorization.\n- A repair may have no reproducible version, safety checks, audit trail, rollback path or tested effect.',
    detection:
        "1. Find repository-visible operational runbooks, SQL/shell scripts, CI admin jobs, maintenance endpoints and privileged deployment roles used for recurring state-changing tasks.\n2. Trace the scripts' effective writes and side effects through current domain invariants, schema migrations, transaction rules, permissions and version history.\n3. Identify who can invoke them, whether privileges are task-scoped, whether changes are reviewed/tested, and whether successful/failed executions leave sufficient audit records.\n4. Demonstrate a credible high-impact bypass, stale schema assumption or untracked privileged command. Generalized access alone is a lead, not proof of an exploitable defect.",
    remediation:
        'Version and test recurring admin operations alongside the system they modify. Prefer narrow, authenticated and audited administrative commands or carefully scoped scripts that enforce domain invariants, validate inputs and support safe retry/rollback. Keep documented break-glass mechanisms separately permissioned and monitored. Consider capacity isolation for admin operations that must function during front-end overload, but do not mandate separate processes in every system.',
    exceptions:
        'Approved database migrations, one-time emergency repairs and restricted maintenance consoles may legitimately use direct elevated access with approvals, backups, review and rollback. A small deployment can retain well-reviewed scripts without adding a new administrative service.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
