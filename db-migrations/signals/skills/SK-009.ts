import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-009.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-stale-agent-instructions',
    name: 'Stale Agent Instructions',
    summary: 'Agent instructions describe obsolete tools, architecture, or workflows.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['agent-skills', 'documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Active instructions describe removed tools, APIs or superseded architecture and workflows because changes were not accompanied by instruction maintenance.',
    consequences: '- Following instructions leads agents to obsolete workflows.',
    detection:
        'Compare agent instructions with active scripts, architecture and supported tools.\n\n**Confirmatory review:** Select an active instruction and identify the referenced script, CLI flag, API, path or stage in the checked-in repository at the same revision. Reproduce the instruction or establish that its target was deleted/replaced and that following it leads to a wrong action, failed command or inappropriate result. Inspect scope-specific versions; a historical document clearly labeled archive is not an active stale instruction.',
    remediation:
        'Review affected instructions alongside architecture, tooling and workflow changes; update or remove obsolete content.\n\nUpdate or delete active rules as part of the code/tool change that invalidated them; link to canonical current commands and contracts. Prefer small scoped references to duplicated prose. Add targeted checks for especially costly or dangerous stale paths when justified.',
    exceptions:
        'Historic notes may remain in clearly designated archives instead of active instructions. Versioned documentation for older maintained release branches is not stale when clearly scoped to those branches.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
