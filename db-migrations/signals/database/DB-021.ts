import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-021.md. Historical DB-021 is not a database key. */
const signal = {
    slug: 'database-shared-database-value-invariant-is-not-enforced',
    name: 'Shared Database Value Invariant Is Not Enforced',
    summary:
        'An important common scalar value rule is checked only by some writers even though the database accepts writes from other paths that must honor it.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A field has a shared, stable business invariant (for example, a bounded numeric range, required presence, or valid value set), but the persistent schema admits invalid values while validation exists only in one service, UI or controller. Multiple independent writers, batch scripts or maintenance paths can bypass the rule. The concern is not every lack of a CHECK constraint: it is a **demonstrable gap in common persistence-level invariant enforcement**.',
    consequences:
        'Invalid or mutually incompatible records can persist through alternate write paths or races. Data-quality repairs and downstream defensive checks multiply, and later migrations may fail when introducing the expected constraint.',
    detection:
        '- Identify a documented, stable value-level invariant and inspect actual DDL, ORM migrations, triggers, check/default/nullability constraints and every known write path.\n- Find at least one permitted writer or direct data path that can commit values the shared contract disallows; include concurrency where relevant. Confirm whether alternate centralized enforcement is genuinely effective.\n- Distinguish domain constraints common to all consumers from application-specific restrictions, workflow-dependent rules, and validation that appropriately lives outside the database.\n- For referential validity use SQLA-005; for logical uniqueness despite a surrogate ID use SQLA-003; for missing database-engine tests use SQLA-025. Do not report multiple signals for the same cause.',
    remediation:
        'Place the common invariant at a suitable authoritative boundary, using CHECK, NOT NULL, FK, UNIQUE or another proven mechanism where appropriate. Clean historic data and stage compatibility-aware constraint rollout; keep application validation for user-facing feedback without relying on it as the sole persistence guarantee. Test rejected writes from representative clients and migration states.',
    exceptions:
        'Cross-store workflows, temporarily relaxed migration phases and infrastructure-managed constraints can have a different enforcement point. A database cannot always express complex or context-specific rules; a proven atomic shared service boundary can suffice. Avoid declaring every nullable or unconstrained column defective.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
