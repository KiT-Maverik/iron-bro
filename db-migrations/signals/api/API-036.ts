import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-036.md; authored source stays frozen. */
const signal = {
    slug: 'read-modify-write-client-silently-drops-unknown-resource-fields',
    name: 'Read-Modify-Write Client Silently Drops Unknown Resource Fields',
    summary:
        'A client removes forward-compatible server fields when it reads a resource, edits one known property and sends a full replacement.',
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
        'A client deserializes an extensible resource into a closed local model, discards new server-defined properties, then constructs a full PUT replacement without preserving the unknown fields. The server interprets absent fields as cleared/defaulted and loses data that the client did not intend to modify.',
    consequences:
        '- Older clients destroy fields introduced by newer server versions during otherwise harmless edits.\n- Rolling API upgrades cause silent configuration or data loss despite individually valid request schemas.',
    detection:
        "- **Schema-version round-trip (Kleppmann, Chapter 4):** Test older client serialization against a newer extensible representation. Preserve fields the client is not responsible for changing when the wire contract promises forward compatibility; also inspect whether the server applies replacement, field-mask or merge semantics. The book's concrete illustration involves persisted records, not specifically an HTTP PUT; use DB-008 for a database-migration writer instead of reporting this API-specific signal twice.\n\n- Verify the response object is contractually extensible and the client subsequently sends a full-replacement update. Determine the server's semantics for omitted fields in that operation.\n- Add a new unknown but allowed field to the fetched representation, change one known property in the old client, then inspect the outbound request and persisted server field.\n- Differentiate this from API-022 (unknown enum value crashes a consumer), API-009 (partial update writes wrong masked fields) and API-010 (generic compatibility changes). Report only when unknown-field loss actually affects an intended round trip.",
    remediation:
        '- Use a supported PATCH/field-mask update for changed fields, or preserve unknown fields across deserialize/serialize when issuing full replacements.\n- Add forward-compatible round-trip tests with old clients and extra response properties; avoid indiscriminately echoing privileged or write-only fields.',
    exceptions:
        '- Schemas explicitly closed to extension, server-owned read-only fields and replacement contracts intentionally resetting omitted fields can legitimately discard unknown values when clients know that contract.',
    supportingPublications: ['designing-data-intensive-applications', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-zalando',
    'designing-data-intensive-applications',
] as const satisfies readonly SignalSetSlug[];
export default signal;
