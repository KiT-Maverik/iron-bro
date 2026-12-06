import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-token-sidecar-exposed-beyond-local-trust-boundary",
    name: "Agent Token Sidecar Exposed Beyond Local Trust Boundary",
    summary: "The Entra Agent ID token sidecar is reachable from an untrusted network despite endpoints that can mint agent tokens without an incoming user bearer token.",
    source: "ai",
    category: "SEC",
    areas: ["infrastructure","agent-workflows"],
    architectureStyles: ["microservices"],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ["docker"],
    agentEnvironments: [],
    problem: "The agent identity SDK sidecar is designed as a local companion service. Its unauthenticated autonomous token endpoint can return an authorization header using configured agent credentials. Publishing that HTTP listener through a public Ingress, LoadBalancer or broad internal network policy may expose a token minting capability beyond the intended pod or trusted application boundary.",
    consequences: "A network caller able to reach the sidecar may obtain usable downstream credentials or use delegated capabilities if the endpoint and configuration allow it. The severity depends on reachable routes, sidecar configuration and downstream permissions.",
    detection: "Inspect Docker/Kubernetes ports, host bindings, Services, Ingress objects, network policies, mesh routes and sidecar listen addresses. Determine which token-related routes are reachable from an untrusted pod or external client; test network reachability in an authorized environment and examine how AgentIdentity is selected.",
    remediation: "Bind or route the sidecar only over loopback or a tightly restricted pod-local interface; remove public Ingress and LoadBalancer exposure and enforce namespace/workload isolation. Prefer workload identity rather than a static production secret; verify external access is denied while the companion agent can still acquire a token.",
    exceptions: "A different dedicated token broker with its own authentication, authorization, rate limiting and threat model is not the unprotected Entra Agent ID sidecar addressed here. A Kubernetes ClusterIP does not automatically imply public exposure; evaluate actual network isolation.",
    supportingPublications: ["microsoft-skill-entra-agent-id"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-skills/skills/entra-agent-id/SKILL.md",".github/plugins/azure-skills/skills/entra-agent-id/references/sdk-sidecar.md",".github/plugins/azure-skills/skills/entra-agent-id/references/sdk-sidecar-deployment.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
