import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'entity-change-events-split-across-unordered-partitions',
    name: 'Entity Change Events Split Across Unordered Partitions',
    summary:
        'Change events for one ordered entity stream are routed to independent partitions without an alternative ordering mechanism.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend', 'data-pipelines'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An event producer partitions a state-change stream using random event IDs, timestamps or an unrelated key. Changes to the same entity can be processed out of order across independently ordered partitions, contrary to the projection contract.`,
    consequences: `- Consumer projections and CDC replicas apply change sequences incorrectly.
- Additional reordering and recovery logic becomes necessary at every subscriber.`,
    detection: `- Inspect partition-key derivation and actual broker ordering guarantee; verify whether all dependent changes to one entity share an ordered partition.
- Run concurrent publish tests for two related updates and look for observed reordering across partitions; check whether consumer-side version guards compensate.
- Do not require one partition for unrelated entities or in systems where order does not matter to domain correctness.`,
    remediation: `- Use a stable entity key for partition affinity when the broker orders within partitions, and include monotonic entity versions where available.
- Alternatively provide explicit causal order and correct consumer reconciliation.`,
    exceptions: `- Deliberately unordered, commutative or version-guarded streams can use alternative partition strategies safely.`,
    supportingPublications: [
        'designing-data-intensive-applications',
        'agent05-opensource-restful-api-guidelines-1tqn4co',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'company-zalando',
] as const satisfies readonly SignalSetSlug[];
export default signal;
