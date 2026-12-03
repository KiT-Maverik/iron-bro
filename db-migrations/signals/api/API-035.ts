import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-035.md; authored source stays frozen. */
const signal = {
    slug: 'url-path-canonicalization-mismatch-across-security-and-routing',
    name: 'URL Path Canonicalization Mismatch Across Security and Routing',
    summary:
        'Different path-normalization behavior in gateway authorization and backend routing lets equivalent URLs reach resources under inconsistent access rules.',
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
        'A gateway, proxy or authorization layer makes its route/access decision using one interpretation of a URL path, while the backend uses a different interpretation after decoding, collapsing separators or resolving path segments. When both interpretations refer to the same effective application resource, inconsistent enforcement can let a request reach a handler under the wrong policy. Path normalization alone is not a vulnerability.',
    consequences:
        "- If security policy covers the gateway's path but not the backend's resolved resource, an alternate encoding or path spelling may reach a protected handler without its intended check.\n- Routing, cache keys and audit records may refer to different logical resources, complicating incident analysis or causing incorrect behavior even where authorization remains intact.",
    detection:
        "- Map each trust boundary's actual path parsing and forwarding: percent decoding (including encoded separators), dot segments, duplicate/trailing slashes, case rules if any, route matching and authorization order. Inspect effective gateway and backend configurations rather than assuming a single canonicalization algorithm.\n- In an authorized integration test, send a canonical path and controlled alternative spellings through the _same ingress_ with at least two permission contexts. Compare the resolved handler/resource and whether equivalent requests receive the same required authorization result.\n- Report a security issue only when a demonstrable policy gap or unintended protected operation is reachable. A harmless redirect, rejected variant or non-security route mismatch is not proof of bypass. Also check domain-level authorization on the resolved object, which may already prevent exposure.",
    remediation:
        '- At the ingress boundary, consistently normalize or reject ambiguous paths before policy evaluation, and make access control operate on the same resolved domain resource that the handler uses.\n- Where multiple proxies are involved, enforce a documented end-to-end path interpretation, and retain backend authorization independent of a raw-path allowlist where appropriate.\n- Add regression tests across gateway/proxy/backend for canonical and encoded variants, including legitimate clients that rely on intentional path distinctions.',
    exceptions:
        '- Applications may intentionally distinguish path spellings or reject noncanonical forms when every policy enforcement and routing layer agrees on those semantics.\n- A discrepancy handled by independent resource-level authorization may be a correctness issue rather than a security finding.',
    supportingPublications: ['zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
