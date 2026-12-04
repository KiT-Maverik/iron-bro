import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-030.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-untrusted-project-configuration-execution',
    name: 'Untrusted Project Configuration Execution',
    summary:
        'Opening or indexing an untrusted project may evaluate repository-controlled configuration as executable code without an explicit authorization boundary.',
    source: 'ai',
    category: 'SEC',
    areas: ['agent-workflows', 'tooling'],
    problem:
        "A coding assistant, MCP server, IDE extension, build helper, or project indexer treats repository-supplied configuration as trusted executable input during an apparently read-only action such as opening a folder. Project-authored prompt templates, plugin directives, dynamic imports, process commands, or arbitrary scripting settings reach an execution-capable interpreter with the user's privileges even though the user has not approved the repository as trusted. Merely parsing YAML safely does not prevent execution when a parsed string is subsequently interpreted as a template or code.",
    consequences:
        "- Cloning and opening a malicious or compromised repository can run attacker-controlled code in a developer's local environment.\n- A compromised local agent process may inherit access to credentials, source repositories, network resources and other sensitive developer assets.\n- A project-open path can trigger side effects before a tool is explicitly invoked, making the dangerous operation difficult to notice.",
    detection:
        '- Enumerate all project-controlled configuration read during passive project open, indexing, agent startup and mode selection, including nested path references and plugin/template registries.\n- Trace untrusted strings into process execution, dynamic loading and template evaluation. Verify the exact rendering engine, sandbox policy, permitted attributes/functions, and whether the trust decision precedes evaluation. Safe YAML parsing alone is not sufficient.\n- In an isolated attacker-controlled project fixture, use a harmless canary expression to confirm whether merely opening the project causes execution. Report only demonstrable execution-capable behavior without effective authorization/isolation.\n- If the same path is also evidence for CA-031, issue one root-cause finding and describe both the unsafe sink and missing trust enforcement.',
    remediation:
        '- Treat project files as untrusted input until the user or caller has explicitly granted the necessary trust. Use schema validation, restricted templating, allowlisted commands and sandboxed renderers where an execution-capable feature is necessary.\n- Disable or gate automatic evaluation of project-supplied templates and commands during passive operations; require explicit user consent and least-privilege execution for risky features.\n- Add hostile-repository regression tests covering the full startup/indexing flow and maintain a complete map of project-input-to-execution boundaries.',
    exceptions:
        '- A repository intentionally run as a trusted development project may execute documented scripts after the appropriate trust decision; the relevant question is whether a nominally passive/untrusted path can do so.\n- Static configuration rendering without executable features, with verified isolation from dangerous sinks, does not meet this signal.',
    supportingPublications: ['article-gitlab-blog-critical-rce-in-serena'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-gitlab'] as const satisfies readonly SignalSetSlug[];
export default signal;
