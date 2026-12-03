import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-011.md (original ID SEG-011). */
const signal = {
    slug: 'uncalibrated-static-analysis-flood-masks-useful-findings',
    name: 'Uncalibrated Static Analysis Flood Masks Useful Findings',
    summary:
        'A required or heavily used analyzer repeatedly produces irrelevant, misleading or unactionable reports that bury its actionable findings.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A static analyzer, linting rule set or automated code-review check is integrated into development but repeatedly emits reports that are false for the actual code, inapplicable to the project, too vague to act upon or disproportionately trivial for the gate where they appear. Findings are presented without adequate prioritization or correction feedback, causing developers or coding agents to ignore or bulk-suppress the output. This is a diagnosable mismatch between analysis configuration, emitted diagnostics and the project's actionable review contract—not merely the existence of warnings.",
    consequences:
        '- Genuine defects are missed among low-value findings, making an apparently comprehensive analysis gate less protective.\n- Agents consume context and review cycles investigating reports that do not warrant changes.\n- Broad ignores, disabled analyzers and habitual dismissal can also hide later high-impact regressions.',
    detection:
        "1. Identify the specific analyzer, configured rule or code-review integration and the behaviors it claims to catch. Inspect its severity, suppression, path filters and actual emitted diagnostics on representative revisions.\n2. Review a meaningful sample of warnings against code and project contracts. Classify confirmed invalid reports, legitimate exceptions, technically correct but irrelevant issues, and messages that omit a clear violating construct. Cite representative cases, not a guessed false-positive percentage.\n3. Look for observable consequences: repeated unexplained dismissals, indiscriminate suppressions, ignored mandatory feedback or actionable findings obscured by output volume. A high warning count without such evidence is insufficient.\n4. Check whether highly critical analysis (for example, security) intentionally accepts a higher review burden and whether a separate triage route exists. Distinguish calibrated nonblocking suggestions from misleading required gates.\n\n**Overlap:** TL-008 applies when an individual diagnostic lacks actionable context; CI-019 requires a repeatedly accepted failing _required baseline_; TL-005 concerns voluminous logs generally. Prefer SEG-011 when the principal causal mechanism is a persistently miscalibrated analyzer's **finding quality and triage** rather than log size alone. SEG-004 concerns a mandatory deterministic rule that is not checked at all.",
    remediation:
        'Tune rules and project-specific exclusions based on validated examples rather than broad disabling. Improve diagnostic wording, severity and contextual examples, offer safe automated fixes for mechanical problems, and provide a feedback path from users/reviewers to analysis maintainers. Track actionable versus dismissed findings with safeguards against gaming, and confirm a representative set of true defects still triggers the analyzer after tuning.',
    exceptions:
        "Exploratory or research analyzers can intentionally report low-confidence hypotheses when labeled as such. High-severity safety/security checks can justify extra false positives with an accountable review process. A temporary wave of warnings during a planned migration is not automatically a permanent analyzer defect. Do not equate 'developer did not fix it' with proof that every finding was false; verify validity and context first.",
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
