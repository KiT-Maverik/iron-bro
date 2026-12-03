import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-022.md; no database-generated identities. */
const signal = {
    slug: 'extensible-api-enum-causes-consumer-failure-on-new-values',
    name: 'Extensible API Enum Causes Consumer Failure on New Values',
    summary:
        'A client assumes a documented open-ended enumeration is exhaustive and crashes or discards resources when a new value appears.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A consumer reads a status or classification field whose contract permits future values but exhaustively switches on only the currently known cases and throws, fails parsing or refuses an otherwise valid response for any new enum member.',
    consequences:
        '- Adding a compatible server enum value unexpectedly breaks deployed clients.\n- Unknown but valid resources disappear from sync paths or cause batch jobs to fail.',
    detection:
        '- Verify the provider explicitly documents the field as extensible, rather than inferring from the fact that it is a string or enum.\n- Inject an unknown future enum value into the consumer response and trace parsing, switch cases, persistence and display; confirm a failure or data loss that violates the declared forward-compatibility contract.\n- Check whether security-critical decisions should fail closed for unrecognized values; safely handling an unknown value need not mean silently granting permissions or interpreting it as a known state.',
    remediation:
        '- Handle unknown values explicitly using an `unknown`/unsupported representation and safe fallbacks in consumer-specific behavior.\n- Keep authorization and financial operations fail-closed when a new value could change trust decisions; retain raw values for diagnostics or compatible replay where safe.',
    exceptions:
        '- Truly closed enumerations with coordinated deploys may reject unknown values by design. Security-sensitive exhaustive switching can be intentional when rejection is the required safe behavior.',
    supportingPublications: ['google-aip-126', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
