import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-001.md. Database identities are server-owned. */
const signal = {
    slug: 'security-client-side-authorization-reliance',
    name: 'Client-Side Authorization Reliance',
    summary: 'Access restrictions exist only in UI and are not enforced by a trusted backend.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['frontend', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A UI condition hides a privileged button, route or field, but the server handling its underlying API operation does not authenticate and authorize the caller against the operation and target resource. The browser cannot be a trust boundary: the same request may be constructed directly, and a session established in a different role or tenant may bypass navigation checks. Do not flag merely because the UI includes role-based rendering when the backend performs independent checks.',
    consequences:
        '- An unauthorized caller may invoke a privileged mutation or read protected data by sending the same HTTP/API request directly.\n- Resource-level permissions can be bypassed across tenants or owners even when every UI control looks appropriately hidden.',
    detection:
        '1. Identify a concrete privileged UI action and trace its network request to the backend handler, middleware, service and data-access path.\n2. Inspect the server-side authentication, operation-level authorization and object/tenant ownership checks for that exact route, including shared policy layers.\n3. In a non-production test environment, reproduce the direct request using an unauthenticated or lower-privilege identity; confirm whether protected state is exposed or changed, not merely whether a hidden UI component can be forced visible.\n4. Check equivalent API routes, background command handlers and alternative transports. Separate missing function authorization (SE-019) and target-object authorization (SE-014) when the more precise mechanism applies.',
    remediation:
        'Enforce least-privilege access decisions in a trusted server layer for each sensitive operation and resource, with policy evaluated for the requesting principal and affected tenant/owner on every call. Keep client-side hiding as presentation only. Add negative integration tests that bypass the UI and assert rejection and unchanged persisted state; do not create redundant checks where a correctly enforced central policy already covers the path.',
    exceptions:
        'Client-side visibility gates are legitimate usability enhancements or feature previews when the actual API already enforces appropriate permissions. Non-sensitive presentation differences do not require authorization. Publicly intended operations may be callable by every user; confirm the documented access policy before claiming bypass.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
