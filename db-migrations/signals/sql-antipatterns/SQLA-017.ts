import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-017.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'random-selection-violates-required-sampling-distribution',
    name: 'Random Selection Violates Required Sampling Distribution',
    summary:
        'A shortcut maps random numbers to database rows in a way that systematically favors some eligible records or omits others despite an equal-chance requirement.',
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
        "Random keys are generated over an ID range and mapped to the next existing key, or a sampling method uses offsets or storage pages without accounting for gaps, filters, changing populations or the method's distribution. The implementation promises a distribution it does not deliver.",
    consequences:
        'Rows after large key gaps can be favored; missing keys can produce no result; some eligible records can be systematically excluded. Fair allocation or analytical sampling becomes misleading even when the query is fast.',
    detection:
        'Identify the intended probability model (uniform rows, weighted selection or approximate sampling) and derive the mapping from random draws to eligible records. Test sparse keys, empty and filtered sets, boundary offsets and concurrent changes. For example, IDs 1, 2 and 100 with next-higher selection give ID 100 most draws. Validate distribution analytically and with representative repeated samples rather than assuming a random function implies uniform results.',
    remediation:
        'Use a uniformly selected index into a stable eligible population, or rejection sampling over a suitable key domain with bounded cost/fallback and correct eligibility. Choose zero-based offsets from 0 through count minus one and consistent ordering/snapshot where needed; handle empty populations explicitly. Validate engine-specific sampling properties and document approximation or weighting.',
    exceptions:
        'Weighted, approximate or intentionally biased sampling can be valid when it matches the specified goal. Dense contiguous eligible keys may make direct random key selection appropriate. SQLA-016 addresses excessive sampling cost, which is a distinct issue from distribution correctness.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
