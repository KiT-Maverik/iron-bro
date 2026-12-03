import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-023.md; no stored identity authored. */
const signal = {
    slug: 'security-unnecessary-sensitive-data-in-broad-event-payload',
    name: 'Unnecessary Sensitive Data in Broad Event Payload',
    summary:
        'A widely delivered event includes confidential fields not required by subscribers, expanding exposure and retention risk.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['data-pipelines', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Event producers embed full customer or internal entities—including personal or privileged attributes—into streams consumed broadly or stored long-term, even though downstream processing only needs limited identifiers and business facts.',
    consequences:
        '- Sensitive data proliferates through logs, brokers, analytics stores and third-party subscriptions.\n- Audience expansion and retention complicate access control and deletion obligations.',
    detection:
        "1. Identify the produced event schema, actual publisher, delivery destinations, subscriber authorization scopes, transport/broker retention settings and log/archive consumers.\n2. For each personal, financial, credential-bearing or tenant-sensitive field, trace which subscribers need it for the event's intended contract. Compare the published payload with a minimal event containing only required identifiers or sanctioned attributes.\n3. Confirm a real breadth-of-exposure mechanism: cross-domain subscription access, persistent replay, dead-letter copies, analytics ingestion, monitoring records or broad cross-tenant consumption without equivalent filtering/encryption.\n4. Verify whether confidentiality is already enforced by topic partitioning, ACLs, per-subscriber projection, encryption or scoped retention. Do not flag event richness solely by field count, and consider compatibility obligations before dropping established payload fields.",
    remediation:
        '- Publish minimized domain-specific event fields, use references or scoped payloads for restricted data, and enforce broker/storage access and retention constraints.\n- Document required personal data flows and audit subscriber permissions.',
    exceptions:
        '- A carefully authorized replication stream or legally necessary event may contain sensitive data with appropriate controls and justified retention.',
    supportingPublications: ['zalando-restful-api-event-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
