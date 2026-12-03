import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'breaking-event-schema-change-without-consumer-compatibility',
    name: 'Breaking Event Schema Change Without Consumer Compatibility',
    summary:
        'A producer changes published event structure or meaning in a way existing asynchronous consumers cannot safely read.',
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
    problem: `An event schema revision removes required fields, changes field types/defaults or changes event meaning while old consumers are still active and must process the stream.`,
    consequences: `- Consumers fail deserialization or silently misinterpret newly emitted events.
- Replay of historical events becomes incompatible with current processing code.`,
    detection: `- Compare old/new event schemas, retained event history and consumer versions; inspect enforced registry compatibility modes and which schema versions consumers actually resolve. Confirm whether the configured mode covers the direction and historical versions needed for retained-event replay.
- Replay representative old and new events through supported consumers and verify that changes meet the published forward/backward guarantees.
- Separate required fields and open/extensible enum semantics from arbitrary style conventions; do not assume all optional changes are safe for strict consumers. Schema-registry acceptance alone is not proof of business-semantic compatibility: check changes to units, identifiers, event meaning and default interpretation.`,
    remediation: `- Use compatible additive schema evolution or a managed new version/topic with coordinated consumer migration and retention/replay policies. Preserve semantic meaning for existing fields; if meaning must change, publish a separately identifiable contract and explicitly migrate readers and stored-event handling.
- Run consumer contract tests and schema-registry compatibility checks before deploying producers.`,
    exceptions: `- Closed, synchronized systems with no older consumers or retained event replay requirements can coordinate incompatible schema replacement.`,
    supportingPublications: [
        'designing-data-intensive-applications',
        'microservices-antipatterns-pitfalls',
        'agent05-opensource-restful-api-guidelines-1tqn4co',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'microservices-antipatterns-pitfalls',
    'company-zalando',
] as const satisfies readonly SignalSetSlug[];
export default signal;
