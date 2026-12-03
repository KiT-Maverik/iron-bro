import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-006.md. Database identities are server-owned. */
const signal = {
    slug: 'security-missing-external-data-submission-policy',
    name: 'Missing External Data Submission Policy',
    summary: 'Agents upload information to outside services without defined scope and authorization.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['agent-workflows', 'mcp'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Agent or CI code serializes source code, review findings, repository paths, credentials, prompts, customer records or operational diagnostics and posts them to an external telemetry, review or support endpoint without an effective data-classification and consent policy for that destination. Even when the destination is a useful service, the export mechanism is a trust-boundary decision, not an automatic consequence of running a local review.',
    consequences:
        "- Proprietary source, credentials, personal data or operational context can leave the authorized environment without the owner's informed approval.\n- Persistent third-party storage or forwarding can exceed the intended scope of the agent's permissions and complicate deletion, retention and incident response.",
    detection:
        '1. Inspect agent tools, MCP actions, CI jobs and SDK integrations for outbound HTTP requests, attachments, analytics calls and review-report submission code.\n2. Trace the exact payload from source artifacts or generated findings through filtering and serialization to its recipient, with destination, retention, enabled-by-default state and consent state.\n3. Check whether the owner knowingly opted into the defined data classes and whether less sensitive aggregation or explicit field withholding is implemented and actually enforced server-side.\n4. Reproduce a declined/withheld scenario in a controlled test and verify no restricted raw data is transmitted; avoid equating any networking or benign published telemetry with an unauthorized leak.',
    remediation:
        'Make external submission an explicit, scoped choice with clear description of recipient, payload and retention; default to local-only for sensitive repository content. Minimize or redact data before network transport, enforce allowlists and field-level withholding, and add tests for revoked/absent consent. Document who controls subsequent storage and deletion. Avoid copying entire repository files merely to provide useful aggregate findings.',
    exceptions:
        'A repository owner may explicitly authorize sending specified data to a trusted external service, including public samples or pseudonymized metrics, under an agreed processing policy. Internal-network APIs and opt-in public telemetry may have separate established authorization. Not every outbound request is a defect; confirm the actual data classification, destination and consent contract.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
