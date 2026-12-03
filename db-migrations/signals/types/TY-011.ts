import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-011.md; original historical ID TY-011. */
const signal = {
    slug: "unjustified-tooling-suppression",
    name: "Unjustified Tooling Suppression",
    summary: "Compiler, linter, formatter, or coverage suppressions are added without documented justification.",
    source: "human",
    category: SignalCategoryCode.MNT,
    areas: ["types","ci-cd"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Agents add `@ts-ignore`, `eslint-disable`, `prettier-ignore`, or equivalent suppression without a concrete reason.",
    consequences: "- Real static-analysis, typing or security findings can become invisible, and later changes may inherit a weakened policy without realizing it.\n- Broad suppressions can turn local exceptions into permanent unreviewed blind spots across modules or CI pipelines.",
    detection: "- Identify new or broadened suppressions in type checking, linting, formatting, security rules, coverage or CI; determine exactly which diagnostic/required gate becomes invisible.\n- Reproduce the underlying finding and inspect the scoped reason, tool limitation and expected duration. Confirm whether a safe refactor or narrow local workaround is available.\n- Report a suppression that materially weakens a required guarantee without a supported rationale; demonstrable false positives and temporary bounded exceptions can be valid.\n\n**Effective compiler configuration:** ",
    remediation: "- Fix the underlying contract or implementation where feasible, then remove stale suppressions and rerun relevant checks.\n- If a suppression is required, scope it to the smallest location/rule, document the concrete false-positive or compatibility reason, and assign an owner/revisit trigger for temporary exemptions.\n- Protect mandatory build and security gates against accidental global relaxations; distinguish stylistic noise from genuine correctness and security checks.",
    exceptions: "Valid tool false positives or external compatibility constraints can require scoped ignores. Legitimate phased strictness upgrades must have verified fallback checks, scoped owners and a migration plan.",
    supportingPublications: ["salesforce-mulesoft-ai-trust-bar","effective-typescript-2e","code-complete-2e"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ["company-salesforce","effective-typescript-2e","code-complete-2e"] as const satisfies readonly SignalSetSlug[];
export default signal;
