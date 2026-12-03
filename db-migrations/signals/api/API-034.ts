import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-034.md; authored source stays frozen. */
const signal = {
    slug: 'conflicting-duplicate-json-members-cross-parsing-boundaries',
    name: 'Conflicting Duplicate JSON Members Cross Parsing Boundaries',
    summary:
        'Different components interpret repeated JSON object keys differently, allowing validation and execution to disagree about the effective input.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A JSON request includes duplicate member names (for example, two role or amount fields). A gateway, validator, signature checker or WAF considers the first value, while the application parser uses the last or exposes both. The actual privileged or business operation can use a value different from the one that was validated.',
    consequences:
        '- An attacker can bypass input validation or policy checks that inspect a different effective value from the business handler.\n- Clients and services disagree on the meaning of a syntactically accepted payload, making incidents difficult to reproduce.',
    detection:
        "- Find JSON parsing at multiple layers of a request, especially WAF/gateway validation and the application or persistence layer. Check whether each parser rejects duplicates or selects different entries.\n- Submit a controlled JSON object with an intentionally repeated relevant key and two distinct safe test values; compare each boundary's effective value and eventual action. Confirm that such payloads are reachable and not rejected upstream.\n- Report a concrete ambiguity or inconsistent interpretation; duplicate keys in a hard-coded test fixture that are rejected before use are not a production finding.",
    remediation:
        '- Reject ambiguous duplicate member names at the earliest trusted parsing boundary and ensure signature, validation and execution all use the same canonical parsed representation.\n- Use libraries/configuration with explicit duplicate-key rejection and add cross-layer regression tests; avoid attempting to fix the problem by relying on key order.',
    exceptions:
        '- A protocol that explicitly parses an alternative to standard JSON with well-defined duplicate semantics might be intentional, but both ends must use and validate that exact contract.',
    supportingPublications: ['source-rfc-editor-org-rfc-rfc8259', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
