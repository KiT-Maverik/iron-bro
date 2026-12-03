import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-022.md. Historical DB-022 is not a database key. */
const signal = {
    slug: 'database-combinable-domain-traits-forced-into-exclusive-type-codes',
    name: 'Combinable Domain Traits Forced into Exclusive Type Codes',
    summary:
        'Independent or overlapping entity traits are modeled as one mutually exclusive code plus proliferating combination values.',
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
        'A single database type/status code attempts to represent properties that can coexist independently, forcing artificial compound values such as `HOME_AND_BUSINESS` to express two valid roles. Each new combination requires another value and changes to consumers that query for either constituent trait. This differs from a legitimate exclusive state machine.',
    consequences:
        'Conditional queries and switch branches omit compound variants, combinations grow rapidly, and independently changing traits become coupled to one enum value. Persistence rules for each attribute become difficult to enforce and evolve.',
    detection:
        '- Inspect enum/code values and `OR` predicates for names encoding two or more independent traits, and review business rules for valid simultaneous memberships.\n- Find readers and writers that must reconstruct constituent traits from composite codes; test whether adding or combining a trait requires enumerating every compound case.\n- Confirm independent semantics and meaningful change/selection requirements. Do not confuse this with DB-015: that signal concerns **different facts occupying the same storage field**, while this signal concerns **multiple simultaneous classifications collapsed into one exclusive choice**.\n- Check whether a normalized membership relation, bit mask, or explicitly validated flags already provides an adequate contract; the particular storage form is not the defect.',
    remediation:
        'Model independent traits as constrained flags, a join/membership table, or another explicit representation that supports intended combinations. Define allowed coexistence and incompatibility rules; migrate existing composite codes by mapping each to its constituent traits, verify coverage, and update consumers atomically or through a compatible transition.',
    exceptions:
        "A closed finite enum whose states truly exclude one another is appropriate; some compact bit sets are sound. Adding many boolean columns for an unbounded or rapidly changing taxonomy may be worse than a relation. The book's flag-column refactoring is one option, not a mandatory schema pattern.",
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
