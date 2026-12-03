import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-026.md; source-only identifier not persisted. */
const signal = {
    slug: 'unrestricted-persistence-crud-bypasses-domain-operations',
    name: 'Unrestricted Persistence CRUD Bypasses Domain Operations',
    summary:
        'A persistence-oriented interface permits callers to mutate domain state without invoking required business operations or invariants.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A domain model exposes unrestricted row-level CRUD methods inherited from an Active Record or comparable persistence abstraction. Callers can update state directly instead of invoking the domain operation that coordinates validation, side effects and transitions.',
    consequences:
        'Mandatory notifications, authorization checks or state-transition rules may be skipped; policy is repeated across controllers or entry points; persistence changes can leak into the business interface.',
    detection:
        'Trace all mutation paths for an entity with a documented nontrivial invariant. Compare direct save/update/delete calls with intended domain operations and demonstrate a reachable bypass of required behavior. Check database constraints, hooks and service-level restrictions before concluding enforcement is missing. Active Record inheritance alone is insufficient.',
    remediation:
        'Expose behavior-oriented operations that enforce the invariant and coordinate persistence via a restricted adapter or composition where useful. Make unsupported direct mutations inaccessible or enforce the invariant at a shared boundary. Test every permitted entry point; retain database-level constraints where appropriate.',
    exceptions:
        'Simple CRUD screens, prototypes and data-centric services with no additional business rule may safely use Active Record. If the only concern is testability or persistence coupling, use TE-006 or the appropriate existing architecture signal instead. CC-036 and CC-054 cover broader cross-entry policy and layer dependency problems.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
