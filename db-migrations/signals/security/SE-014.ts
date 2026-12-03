import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-014.md; no stored identity authored. */
const signal = {
    slug: 'security-missing-object-level-authorization',
    name: 'Missing Object-Level Authorization',
    summary: 'Authentication is present but access to a particular object is not authorized.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend', 'rag'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An authenticated principal can read, update, delete or invoke an operation on a specific protected object that the service's actual access policy does not authorize. A route accepting an object ID is not inherently vulnerable; the issue occurs when the resolved resource and requested operation are not subject to effective authorization.",
    consequences:
        "- An attacker with a valid account may view another tenant's records, modify someone else's resources or perform unauthorized destructive actions merely by changing a resource identifier.\n- A response that distinguishes protected existing objects from unknown ones may reveal sensitive resource existence when the domain promises non-disclosure, even if the mutation itself is denied.\n\n- In RAG, an unauthorized chunk can contaminate an answer even when the response hides the original document identifier.",
    detection:
        "**Multi-hop authorization context (Secure by Design, Chapter 13):** Follow a user-initiated request through services, message queues and callbacks. Determine whether the downstream service can evaluate the _original subject's_ permission to access the resolved object, or merely trusts a powerful service account without the policy's delegation constraints. Check validated identity and tenant context, expiry/audience/scope or equivalent trusted authorization propagation; do not demand forwarding an original bearer token verbatim. A service account can legitimately operate on behalf of a user if the authorization model explicitly allows and enforces the delegation.\n\n- Establish the policy for the caller, operation and resource, including membership, tenancy, delegation or public sharing. Trace the object ID from route/query/body through actual resource resolution and authorization, including trusted gateways or shared policy engines.\n- Using controlled identities and two test resources with different permissions, attempt read, update, delete and nested/subresource operations across principals. Verify both HTTP response and durable effects; ensure list filters and direct-by-ID accesses apply equivalent restrictions.\n- For resources whose existence is secret, compare unauthorized access to existing and nonexistent identifiers under the same policy. Do not treat a 404-versus-403 difference as a violation where the resource-existence policy intentionally permits disclosure.\n- Confirm the test caller really lacks permission and no equivalent enforcement occurs upstream. Distinguish SE-019 (permission to invoke an operation at all) and SE-011 (ability to overwrite protected attributes); report one underlying control failure rather than duplicate IDs.\n\n- For RAG, trace vector, keyword and hybrid retrieval and cached citations. Enforce user-derived ACLs for every protected chunk before it reaches the model; inherited document metadata or a service-account token alone does not prove effective authorization. Test access revocation and similarity-result exposure. For derived artifacts after source permission changes, see AI-021; report a single missing memory grant under this signal or AI-011, not both.",
    remediation:
        "- Enforce authorization against the resolved object and requested action at an authoritative service/data-access boundary, not merely a valid session or a UI visibility rule. Scope data queries by principal/tenant where appropriate, and prevent cross-tenant object selection before sensitive state is returned or changed.\n- Apply equivalent checks to bulk endpoints, nested routes and internal entry points; use a verified trusted upstream policy decision when the architecture intentionally centralizes enforcement.\n- Add role-and-object negative integration tests plus regression tests for permitted sharing and administrators. Where required by the domain's secrecy policy, return externally indistinguishable responses for unauthorized and nonexistent resources while keeping useful restricted audit information.\n\n- Apply RAG permissions before returning protected chunks to the model; reauthorize or invalidate cached results on grant changes.",
    exceptions:
        '- Deliberately public objects, valid shared links or delegated access may authorize reads without a resource owner match; confirm their actual permission model rather than demanding owner-only access.\n- Trusted upstream resource-level authorization can satisfy the requirement when coverage across all reachable handlers and resource IDs is demonstrated.\n\n- Managed retrieval or database row-level security may already enforce object grants; verify effective scope rather than duplicating checks.',
    supportingPublications: [
        'secure-by-design',
        'aws-prescriptive-generative-ai-data-and-retrieval',
        'microsoft-azure-foundry-rag',
        'source-owasp-aisvs-1-0',
        'source-owasp-rag-security-cheat-sheet',
        'source-owasp-api-security-top-10-2023',
        'google-aip-211-authorization-checks',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'company-amazon-aws',
    'company-microsoft',
    'source-owasp-aisvs-1-0',
    'source-owasp-rag-security-cheat-sheet',
    'source-owasp-api-security-top-10-2023',
    'company-google',
] as const satisfies readonly SignalSetSlug[];
export default signal;
