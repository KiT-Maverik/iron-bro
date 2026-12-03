import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/SBD-SE-005.md, not a verified production incident. */
const signal = {
    slug: 'security-untrusted-input-can-forge-or-corrupt-operational-log-records',
    name: 'Untrusted Input Can Forge or Corrupt Operational Log Records',
    summary:
        'Untrusted values enter an operational logging format without effective structural encoding or limits, letting input alter record meaning or downstream log processing.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['backend', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A handler writes caller-controlled identifiers, headers, payload fragments, or other unchecked text into logs that downstream consumers treat as structured or trusted records. Delimiters, newline/control characters, escape sequences, huge values, or payloads with embedded synthetic timestamps/severity/JSON members may change how a collector, alert, dashboard, or forensic tool interprets the event. A later normalization or parsing step can turn this into a **second-order log injection or integrity** issue.\n\nThe concern is not simply logging a string: structured logging with proper escaping, length limits, restricted field interpretation and safe downstream parsing can accept untrusted values correctly.',
    consequences:
        '- Attackers may forge apparent operator/audit entries, hide an event in noisy or malformed output, or misattribute a request.\n- A parser, collector, or dashboard consuming injected log content may behave incorrectly or interpret attacker text as a new record.\n- Large injected values can overwhelm log processing, storage or alerting when there are no effective limits.',
    detection:
        '1. Identify log calls handling externally supplied data, such as a URL, reservation ID, username, user-agent or downstream response. Follow the data to its _effective_ serialized format, collector and any parsing/indexing or alerting logic.\n2. Inspect how field values are escaped, encoded, bounded and classified. In plain-text logs, test line breaks, control characters and message prefixes; in JSON/structured logs, verify the serializer preserves data as one field rather than raw concatenated structure.\n3. With safe synthetic payloads in an isolated environment, verify whether untrusted text can create another apparent event, change severity/identity/category, break a structured parser or trigger an unauthorized log-consumer behavior.\n4. Confirm a consequential interpretation or resource-budget failure and the absence of equivalent safeguards in SDKs, collectors or sinks. The mere existence of `logger.info(userInput)` is insufficient evidence of a vulnerability.',
    remediation:
        'Use structured log APIs with context-appropriate escaping and normalization, bounded field sizes, stable event identifiers, and safe parsing at downstream consumers. Distinguish trusted metadata from untrusted user fields; restrict or sanitize control characters where the log transport requires it. Keep required provenance and correlation fields outside user-controlled payloads. Apply log ingestion quotas if an attacker can generate disproportionate load.',
    exceptions:
        'An appropriately encoded log field, read as data by a bounded and trusted collector, may safely contain arbitrary user text. Investigative debugging may intentionally store supplied payloads in restricted environments with suitable quotas and redaction.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
