import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-003.md. Database identities are server-owned. */
const signal = {
    slug: 'security-untrusted-executable-contributions',
    name: 'Untrusted Executable Contributions',
    summary: 'Externally contributed data causes execution of untrusted code when declarative inputs would suffice.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['agent-workflows', 'ci-cd'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description:
        'Crowdsourced content, JSON translations, issue text, or external PRs become a code-execution risk when an ingestion workflow treats untrusted contributions as privileged scripts or commands.',
    problem: 'External contributions are executed as code when a constrained data format would suffice.',
    consequences: '- Untrusted submitters gain a route to execute unintended operations.',
    detection:
        "Trace externally contributed content through validation, branch creation and CI workflow triggers. Determine whether untrusted data can reach executable scripts, elevated tokens, secrets or write-capable automation without a reviewed trust transition.\n\nFor model-generated executable contributions, inspect actual executor privileges and containment; see AI-016 for workflows where execution is an intended feature rather than an avoidable ingestion design.\n\n**OWASP-specific code check:** Inspect imported/external executable content and whether a declarative contract could avoid privileged execution. OWASP's 'unexpected code execution' risk is general: if code execution is intentionally necessary, the relevant separate review is AI-016's sandbox boundary rather than automatically banning that capability.",
    remediation:
        'Prefer strict declarative contracts for data contributions. Validate content, limit allowed paths and write to a draft PR without granting untrusted submissions privileged CI execution. For code contributions, establish explicit isolated and reviewed execution boundaries.',
    exceptions:
        'A code-contribution pipeline can execute untrusted code only with effective isolation, no privileged credentials or secrets, and a deliberately reviewed authorization boundary. A nominal sandbox alone is not proof of safety.',
    supportingPublications: ['huggingface-smolagents-secure-code-execution', 'source-owasp-agentic-top-10-2026'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-hugging-face',
    'source-owasp-agentic-top-10-2026',
] as const satisfies readonly SignalSetSlug[];
export default signal;
