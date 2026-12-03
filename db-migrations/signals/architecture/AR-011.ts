import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unjustified-backward-compatibility',
    name: 'Unjustified Backward Compatibility',
    summary:
        'Obsolete interfaces and compatibility layers are preserved despite absent external compatibility requirements.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['repository', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Agents retain obsolete aliases, adapters, fields or fallback paths by default even when all affected consumers are controlled and no supported compatibility or migration requirement justifies retention.`,
    consequences: `- Redundant aliases and fallback paths multiply code and test cases and obscure which interface should be used for new work.
- Incorrect assumptions about legacy consumers can also lead teams to retain deprecated behavior indefinitely or, conversely, remove legitimately required compatibility without adequate impact analysis.`,
    detection: `- Identify the legacy aliases, adapters and fallback branches; trace actual callers, release/version promises, persisted formats and third-party consumers.
- Determine whether a supported external contract, published API, migration window or deployed older client requires compatibility. Include cross-repository and dynamic consumers; a local grep cannot prove absence.
- Raise a finding only when the compatibility layer has no supported consumer or concrete migration purpose and imposes discernible maintenance cost. Record uncertainty and request owner confirmation before removing externally visible behavior.`,
    remediation: `- For controlled consumers with no remaining compatibility obligation, migrate callers and remove legacy interfaces, duplicated tests, stale docs and fallback configuration together.
- If compatibility remains required, record a deprecation boundary, sunset criteria and tests for old-version interoperability; avoid adding wrappers by default.
- Verify affected call sites and compatibility fixtures, and communicate any intentional breaking change through the project's release policy.`,
    exceptions: `- Published APIs, persisted formats, long-lived deployed clients and external migration promises can require compatibility that is invisible to local repository search.
- Documented, time-bounded transitions with clear remaining consumers are not unjustified compatibility.`,
    supportingPublications: [
        'software-engineering-at-google',
        'agent05-github-about-lessons-in-spec-coding-md-19suyzc',
        'agent05-dev-googleai-how-context-drift-impacts-your-ai-agents-1iph-1tt0wu0',
        'agent05-netflixtechblog-beyond-api-compatibility-building-a-tool-to-measure-the-blast-radius-of-library-changes-9-iuicpg',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'company-google',
    'company-netflix',
] as const satisfies readonly SignalSetSlug[];
export default signal;
