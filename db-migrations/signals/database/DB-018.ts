import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-018.md. Historical DB-018 is not a database key. */
const signal = {
    slug: 'database-destructive-cascade-crosses-an-independent-entity-lifecycle',
    name: 'Destructive Cascade Crosses an Independent Entity Lifecycle',
    summary:
        'A database cascade deletes records that the domain does not regard as owned dependents of the deleted parent.',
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
        'A foreign-key `ON DELETE CASCADE` rule, trigger, or application-driven cascade deletes records that are not lifecycle-owned by the removed row. For example, deleting an organizational division unexpectedly deletes employee entities rather than disassociating, transferring, rejecting, or preserving them. The problem is **misidentified ownership and deletion scope**, not use of cascades itself.',
    consequences:
        'An ordinary parent deletion can permanently remove independently valuable records across a multi-level dependency graph. Hidden transitive cascades can make the blast radius difficult to review and recover from.',
    detection:
        "- Inspect actual foreign-key `ON DELETE` actions, triggers, ORM cascade options and application delete paths, including multi-hop relationships. Distinguish SQL cascades from ORM entity deletion; both can apply.\n- Establish which child entities genuinely cease to exist when the parent disappears. Trace a representative parent delete through dependent tables, counts, restoration requirements and contractual retention.\n- Confirm a reachable deletion path removes an independently owned or retained entity, or that the cascade's scope contradicts an explicit domain rule. Do not infer an issue merely because a cascade affects many rows.\n- Check that transaction boundaries, authorization and tests cover the actual transitive result. SQLA-005 covers **missing referential integrity**; this signal covers a **destructive but enforced relationship policy**.",
    remediation:
        'Model true ownership and desired referential action explicitly: cascade for lifecycle-dependent children, restrict deletion when dependents must be handled first, or reassign/detach when permitted. Review transitive effects and add database-backed tests for both allowed and rejected parent deletion; migrate unsafe policies with data-preserving deployment steps.',
    exceptions:
        'Cascading deletion of order items with an order or disposable subordinate records is often correct. Very large cascades may be a performance/operational problem even if ownership is correct, but size alone does not establish this signal.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
