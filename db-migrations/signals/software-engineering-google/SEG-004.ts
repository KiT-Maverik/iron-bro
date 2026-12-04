import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-004.md (original ID SEG-004). */
const signal = {
    slug: 'material-repository-rules-lack-reliable-automated-enforcement',
    name: 'Material Repository Rules Lack Reliable Automated Enforcement',
    summary:
        'A deterministic, consequential repository-wide rule is declared mandatory but violations can routinely reach the intended integration gate.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['repository', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A project relies on a clear, machine-checkable coding, formatting or structural rule to protect an important invariant, but its actual validation workflow does not check that rule on eligible source changes, or checks only a narrower file set. Repeated compliance is left to a reviewer remembering a prescribed mechanical step, even though the project treats the rule as mandatory.',
    consequences:
        '- Equivalent code changes receive inconsistent acceptance depending on reviewer familiarity, creating avoidable drift or latent defects.\n- Code review cycles are spent on deterministic mechanical issues while meaningful architecture and behavior receive less attention.\n- New code or new package paths can silently bypass an otherwise important repository contract.',
    detection:
        '1. Find a currently applicable **mandatory** rule in repository documentation, declared tooling configuration or a published internal contract. Identify which files or packages it governs and why noncompliance would matter.\n2. Determine whether it can be checked reliably with existing language tooling, a configured formatter, static analyzer or narrowly scoped validation. Separate simple deterministic checks from judgment-based architectural guidance.\n3. Trace the normal local and integration validation paths, configuration include/exclude patterns and check visibility. Confirm an eligible violating example would be accepted, or that the configured check is absent from the required gate.\n4. Do not claim a defect merely because a style guide lacks a corresponding lint rule; show the necessary rule, feasible check, actual assurance gap and meaningful consequence.\n\nDistinguish AR-006 (observed inconsistent implementations), TL-007 (multiple independently maintained tooling policies) and CI-019 (known failing _required_ CI gate routinely ignored). Prefer the most specific proven failure rather than issuing overlapping reports.',
    remediation:
        'Use the existing standard formatter, compiler check or static-analysis rule where viable, connect it to an appropriate pre-submit or CI quality gate, and provide a reproducible local command with actionable failure messages. Scope checks correctly to supported packages; allow explicit documented exceptions when needed. Avoid introducing costly custom scanners or blocking workflows for minor subjective preferences.',
    exceptions:
        'Some rules require contextual engineering judgment, cannot be automated safely, or have legitimate per-package exceptions. Manual code review remains essential for correctness and design. Exploratory prototypes or narrowly scoped repositories may reasonably defer enforcement when its verified costs exceed the consequences; not every stylistic preference justifies a blocking check.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
