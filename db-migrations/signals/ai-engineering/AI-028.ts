import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'mcp-resource-server-passes-inbound-access-tokens-to-downstream-apis',
    name: 'MCP Resource Server Passes Inbound Access Tokens to Downstream APIs',
    summary:
        'An MCP server reuses a client-issued bearer token as a downstream service credential instead of enforcing its own audience and delegation boundary.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['mcp', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `MCP server or tool-handler code extracts an inbound OAuth bearer credential intended for the MCP resource server and forwards the same token unchanged in calls to a separate API. Inbound audience, issuer, scope and requester identity are not reliably distinguished from downstream authorization. This is a **token delegation / confused-deputy architecture issue**, not an ordinary failed API request.`,
    consequences: `- A downstream service may accept a bearer outside the intended audience or receive credentials it must not possess, expanding compromise scope.
- Authorization and auditing can incorrectly conflate the requesting user, MCP server and downstream operation.`,
    detection: `- Trace inbound \`Authorization\` headers and token acquisition across MCP middleware, tool handlers and downstream HTTP/gRPC clients. Determine the token's audience, scope and intended resource, and whether identical raw bearer material is reused externally.
- Inspect request-time issuer/audience/expiry/scope validation and authorization of specific tool arguments. The official MCP authorization specification explicitly prohibits forwarding an inbound MCP bearer token to an upstream API. Confirm an actual pass-through path; using an independently obtained audience-specific downstream token is not this signal.
- Use synthetic credentials or test tokens to confirm that an MCP-audience token is not forwarded to a different downstream service in an authorized test environment.`,
    remediation: `- Validate each incoming token for the MCP resource server and authorize the requested tool and arguments under the effective principal.
- Use properly scoped service credentials or an audience-specific on-behalf-of/token-exchange flow for downstream APIs, keeping issuer, target and allowed actions explicit. Avoid placing credentials in the model context or outputs.`,
    exceptions: `- A correctly scoped token obtained for a downstream resource using an authorized delegation protocol is not unmodified pass-through.
- Some same-resource proxy architectures share a legitimate token audience; verify actual trust boundaries before reporting. MC-004 concerns broad privileges in general, while this signal concerns **reusing a credential across audience boundaries**.`,
    supportingPublications: [
        'agent05-model-context-protocol-authorization-2025-11-25',
        'source-owasp-mcp-security-cheat-sheet',
        'source-owasp-aisvs-1-0',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'source-owasp-mcp-security-cheat-sheet',
    'source-owasp-aisvs-1-0',
] as const satisfies readonly SignalSetSlug[];
export default signal;
