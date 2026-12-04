import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-014.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'ordinary-stored-values-masquerade-as-missing-data',
    name: 'Ordinary Stored Values Masquerade as Missing Data',
    summary:
        'An otherwise meaningful scalar or artificial referenced row stands for absence, forcing unrelated queries to recognize an implicit sentinel convention.',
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
        'A schema prohibits NULL even for legitimately absent facts, so values such as zero, negative numbers, empty strings, special dates or dummy parent records are used to represent unknown or inapplicable data. Each consumer must know the convention and distinguish it from actual values.',
    consequences:
        'Sentinels can contaminate sums, averages, joins and reports, collide with newly legitimate values, and produce fake business entities or misleading foreign references.',
    detection:
        'Trace defaults, NOT NULL constraints, placeholder rows and repeated exclusions in SQL and ORM logic. Establish whether the sentinel is distinguishable from valid data and whether all consumers preserve the distinction. Test aggregation and future legitimate values; confirm a missing-value contract rather than flagging every special constant.\n\nBefore introducing a default or replacing historical NULLs, establish whether absent/unknown is meaningful and whether a proposed replacement is genuinely valid. A placeholder chosen merely to make a constraint migration pass can erase meaningful uncertainty.',
    remediation:
        'Represent a single missing-value case with a nullable typed column where appropriate. If several absent states have distinct business meanings, model them explicitly with a status/discriminant and enforce consistency with the value. Migrate sentinel data carefully, removing dummy references only after resolving genuine uses, and test downstream reports and filters.',
    exceptions:
        'An external file format may require a documented sentinel translated at the boundary; protocol-reserved values or explicitly modeled domain states may be legitimate. A genuine numeric zero is not absence. SQLA-013 concerns how SQL evaluates nullable operands, not whether absence was encoded as data.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
