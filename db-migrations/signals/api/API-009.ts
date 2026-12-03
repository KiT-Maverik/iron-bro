import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-009.md; frozen source remains intact. */
const signal = {
    slug: 'partial-update-ignores-declared-field-selection',
    name: 'Partial Update Ignores Declared Field Selection',
    summary:
        'A partial-update handler changes fields outside the explicit requested field set or replaces omitted values unexpectedly.',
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
        'An API accepts an update mask, PATCH document or equivalent partial-update contract but merges the entire request resource or treats omitted fields as resets, changing unrelated state.',
    consequences:
        '- Clients silently overwrite concurrent or unrelated updates.\n- Partial updates can reset defaults, clear fields or mutate output-only properties.',
    detection:
        '- Inspect the request field-selection contract, mapping rules and the resulting database write set; distinguish absent from explicitly cleared values.\n- Test a request changing one allowed field while including different values in out-of-mask fields; confirm those extra fields do not change.\n- Check whether an explicit full-replacement PUT or documented overwrite semantics are intended before filing.',
    remediation:
        '- Enforce update-mask/path selection, validate mutable fields, and construct a write set containing only requested and authorized changes.\n- Define clear/omit behavior and add regressions around nested, repeated and output-only fields.',
    exceptions: '- Full-replacement operations deliberately modify all fields according to their published semantics.',
    supportingPublications: ['google-aip-134', 'google-aip-161'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
