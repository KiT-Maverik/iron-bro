import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-012.md; frozen source remains intact. */
const signal = {
    slug: 'soft-deleted-entity-still-treated-as-active',
    name: 'Soft-Deleted Entity Still Treated as Active',
    summary:
        'An entity marked deleted remains reachable as active through ordinary list, detail or mutation paths contrary to the deletion contract.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A service implements logical deletion but some read paths omit the active-record condition or mutations continue to operate on soft-deleted state as if the entity exists.',
    consequences:
        '- Deleted resources reappear in ordinary queries or remain unintentionally mutable.\n- Recovery and retention semantics become contradictory across endpoints.',
    detection:
        '- Identify the declared soft-delete lifecycle and enumerate list/get/update/relationship queries including background jobs and joined lookups.\n- Create a deleted record in a controlled test and exercise normal and administrative paths, verifying expected visibility and mutation behavior.\n- Distinguish intentional admin/recovery operations and retention/audit APIs that explicitly include deleted records.',
    remediation:
        '- Centralize active/deleted scope predicates or enforced lifecycle rules and apply them consistently at query and mutation boundaries.\n- Provide explicit recovery/admin routes with appropriate access control rather than accidental leakage through standard endpoints.',
    exceptions:
        '- Administrative views, retention exports and authorized undo workflows should intentionally expose deleted records.',
    supportingPublications: ['google-aip-164'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
