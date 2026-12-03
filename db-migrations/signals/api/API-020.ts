import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-020.md; no database-generated identities. */
const signal = {
    slug: 'explicit-default-value-collapsed-into-field-absence',
    name: 'Explicit Default Value Collapsed Into Field Absence',
    summary:
        'Serialization or validation cannot distinguish an intentionally provided zero, false or empty value from an omitted field when the contract requires that distinction.',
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
        'An input field uses presence to represent user intent (for example `0` means a valid quantity or rating and omission means retain an existing value), but the parser, schema, mapper or defaulting code treats an explicitly provided default value as absent. Alternatively, the API claims distinct null/omission semantics but drops that distinction before applying the operation.',
    consequences:
        '- Intentional zero values are ignored, replaced with defaults or misinterpreted as a request to leave state unchanged.\n- Updates and create requests can silently produce incorrect resources despite passing type checks.',
    detection:
        "- Read the API's published semantics for field absence, explicit zero/false/empty string, and null; identify whether the contract actually distinguishes them.\n- Send controlled requests covering omitted, explicit default, explicit non-default and null (if allowed), then inspect the serialized request, validation result and durable effect. Trace truthiness checks, nullish coalescing, optional/nullable schema conversions and database defaults.\n- Distinguish this from API-009 (an update mask ignored or applied too broadly). Do not flag defaults when omission and explicit defaults are intentionally equivalent.",
    remediation:
        '- Use presence-aware parsing, schemas and update mapping; reserve truthiness checks for genuinely boolean conditions, not input-presence detection.\n- Document or simplify the contract so the presence distinction is explicit and consistently supported; add boundary-value tests.',
    exceptions:
        '- Many APIs deliberately treat omitted and default values as equivalent. JSON Merge Patch explicitly distinguishes `null` from omission as part of its standard semantics; that is not inherently a bug.',
    supportingPublications: ['google-aip-149', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
