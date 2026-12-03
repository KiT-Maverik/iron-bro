import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'persistent-high-churn-complexity-hotspot',
    name: 'Persistent High-Churn Complexity Hotspot',
    summary:
        'Consequential changes repeatedly concentrate in hard-to-modify code, with history and current structure together showing material maintenance friction.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A source module or small, identifiable area is repeatedly changed for consequential product or maintenance work, while its current control flow, interwoven state, or design makes those changes unusually difficult to understand, isolate or verify. Recent version history and present implementation both provide evidence of sustained maintenance friction. This is a _code-evolution hotspot_, not the mere existence of a large file, a high commit count, an active feature or a complex algorithm.

A module can exhibit the problem **without** mixing unrelated responsibilities: the design may be cohesive but still make routine changes unexpectedly risky or expensive. Conversely, low cohesion without material repeated change exposure is covered more directly by AR-005.`,
    consequences: `- Recurring changes impose substantial comprehension, review, verification or debugging effort in the same area.
- High-impact edits repeatedly touch fragile conditions, shared state or intertwined operations and can introduce regressions.
- Refactoring effort may be misallocated toward visibly large but rarely modified modules while actively troublesome code continues to accumulate change risk.`,
    detection: `**Churn-aware hotspot triage (Tornhill, Chapter 14, pp. 164–174):** When commit frequency is distorted by differing commit sizes or squashed/long-lived branches, inspect substantive lines added and removed as an alternate change-effort proxy. Combine churn **with** present structural complexity and representative diffs; prefer recent, relevant periods over a lifetime total. Absolute churn and churn divided by module size have different sampling biases; the book discusses conflicting research on which predicts defects better and does **not** establish a universal winner. A net-decreasing file can still be difficult to maintain, while high deletion counts may represent successful simplification; count both directions without labeling deletion itself a defect. Inspect spikes in context—the book's extreme Code Maat spike came from committed static test data, not a burst of production logic. Exclude generated files, vendored content, formatting/renames and beneficial incremental refactors where possible before concluding that harmful design friction persists.

**Evolutionary complexity trend (Tornhill, Chapter 6):** If repeated changes make a module a hotspot, compare meaningful revisions rather than judging only the latest snapshot. The book uses indentation depth as an inexpensive structural proxy and tracks total, mean and variation (pp. 57–64); also inspect actual branching, nested conditions and change costs. An increasing total may reflect added functionality rather than worsened existing code; a decreasing mean or a simplification in recent commits can mean the hotspot is improving. Beware auto-formatting and changed indentation conventions, which can create an artificial trend, and flat constructs that conceal genuine complexity. Only conclude deterioration when the historical signal aligns with code-level evidence of growing maintenance risk.

1. **Identify the actual change surface.** Examine relevant version-control history (for example, \`git log --numstat\` or an equivalent analysis) for files/modules that receive repeated substantive edits in a _specified, context-appropriate window_. Compare within the repository or subsystem; document the period, workload and rationale. Account for renames, moved files and changed ownership when possible.
2. **Inspect structural difficulty independently.** Read representative current code and diffs, and examine branching, nested conditions, interacting state, cross-cutting edits, unclear responsibility boundaries or nontrivial data/control flow. File length, indentation, cyclomatic complexity or change count may help prioritize inspection but cannot individually establish the finding.
3. **Confirm material friction.** Inspect several representative change histories, change requests, regression fixes or tests. Determine whether ordinary changes repeatedly require disproportionate edits, prolonged investigation, risky coupling or substantial re-verification because of the code's structure. Distinguish repeated _necessary feature work_ from repeated _avoidable design costs_.
4. **Verify the apparent trend.** Check whether recent changes have simplified the module or whether the hotspot has already cooled down. Exclude bulk reformatting, generated/vendor artifacts, large imports, release/version bumps and mechanical migrations from claims of domain-logic churn where they would dominate the sample.
5. **State the uncertainty.** Report the actual history interval, relevant modules, structural evidence, representative changes and the plausible maintenance cost. If only a metric is available, classify the module as **worth investigating**, not a confirmed engineering defect.

The source uses Git change frequency as a _rough proxy for effort_ and lines of code as a _rough proxy for complexity_ (Chapters 2–3). Its key observation is that their intersection may guide where to inspect; it expressly recognizes commit-style bias, analysis-window sensitivity, configuration false positives and the need for expert judgment. Do not claim a universal threshold, a calculated defect probability or proof of a design error from these proxies.`,
    remediation: `Prioritize the identified code for proportionate review and targeted regression tests or characterization checks before major restructuring. Investigate why changes are costly: clarify a complex contract, separate distinct reasons to change (AR-005), isolate risky state transitions, simplify a repeatedly modified decision flow, or introduce a meaningful test seam. Prefer small, independently verifiable changes and re-evaluate the hotspot over comparable future periods.

Choose refactoring only when expected maintenance or reliability gains justify regression risk, compatibility constraints and the cost of modifying the code. Where redesign is too risky, focused tests, documented boundaries and closer review can be a rational interim response. Do not mandate extra abstractions or arbitrary file-size limits just to reduce a metric.`,
    exceptions: `- Raw churn rates, periodic bulk merges, and absolute-versus-relative churn rankings are not defect scores. Examine long-lived branches, scheduled imports, bulk test fixtures and improving refactors, and use the smallest valid interpretation backed by actual source and change history.

- A raw upward trend in indentation, total lines, or a code-shape metric is not sufficient evidence of degraded maintainability; legitimate feature growth, syntax style, formatters and refactoring can change the proxy independently of actual coupling or reasoning burden.

- A frequently edited but clear, cohesive module may be a healthy focus of ongoing development.
- A large or complex module that is stable, well protected and seldom modified may not justify immediate intervention.
- Configuration, generated code, data migrations, vendored files and intentionally changeable tables may accumulate many commits without this mechanism.
- Recent cleanups, deliberate short-lived migrations, team conventions for commit granularity and a mismatched historical window may create false positives.
- Domain complexity that cannot safely be simplified does not by itself demand architectural extraction. If actual maintenance friction cannot be confirmed from available artifacts, report an evidence gap rather than alleging poor code.

**Catalog boundary:** AR-005 diagnoses independently changing responsibilities and poor decomposition, even without substantial historical churn. This signal diagnoses _verified ongoing change exposure combined with harmful structural difficulty_, which may exist in a cohesive module. Change coupling between **different** modules and their architectural implications is a separate investigation in Chapters 7–8 of the source book.`,
    supportingPublications: ['your-code-as-a-crime-scene'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['your-code-as-a-crime-scene'] as const satisfies readonly SignalSetSlug[];
export default signal;
