import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-memory-writes-lack-provenance-and-trust-classification',
    name: 'Agent Memory Writes Lack Provenance and Trust Classification',
    summary:
        'Long-term memory stores model inferences alongside verified facts without representing their source or verification status.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['rag', 'agent-context'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The long-term memory writer accepts generated summaries, peer-agent messages or tool-derived interpretations as the same record type used for verified domain facts. The storage schema and read-side contract cannot distinguish provenance, confidence or trust status, so later agents can consume invented assertions as established state. An incorrect remembered sentence is a **symptom**; the code-level signal is the missing separation of memory classes and promotion controls.`,
    consequences: `- A fabricated claim becomes a persistent premise for future actions; successive agents can reinforce the same erroneous state.
- Affected records may be difficult to trace, quarantine or correct after propagation.`,
    detection: `- Inspect memory schemas, consolidation jobs, write adapters and read-time prompt assembly. Determine whether fact status, source identity and revision/correction state are represented and whether model-generated claims can be promoted to trusted memory without a qualifying verification boundary.
- Trace memory from a tool output or model inference through persistence and future retrieval, including summaries made by peer agents. Use a benign false synthetic claim only to test an identified unguarded path.
- A raw conversation archive, explicitly labeled hypothesis or user preference is not a defect merely because it might be inaccurate.

**OWASP-specific code check:** Review durable memory write paths for tool/model output provenance, source verification and trust classification before promoting assertions to authoritative memory. AISVS C8.2.3 addresses unvalidated agent/tool output promoted into trusted stores; not all stored subjective notes require fact checks.`,
    remediation: `- Preserve provenance and distinguish verified records, user-authored preferences, unverified inferences and quotations in the persistent schema and downstream retrieval contract.
- Apply proportionate fact verification before promoting consequential claims; support correction, invalidation and quarantine where later actions depend on the record.`,
    exceptions: `- Subjective preferences and creative notes need not undergo factual verification if their status is unambiguous.
- Some systems should never auto-promote inferred memory. AI-011 concerns tenant isolation; SE-005 covers instruction injection, not unsupported _facts_.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentsec01-bp02-html-1lex1k0',
        'agent05-docs-agentic-ai-lens-agentsec01-bp03-html-1xzng8d',
        'source-owasp-aisvs-1-0',
        'source-owasp-agentic-top-10-2026',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'source-owasp-aisvs-1-0',
    'source-owasp-agentic-top-10-2026',
] as const satisfies readonly SignalSetSlug[];
export default signal;
