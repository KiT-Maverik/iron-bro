import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-002.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-neglected-dependency-vulnerabilities',
    name: 'Neglected Dependency Vulnerabilities',
    summary: 'Known dependency security advisories are not evaluated, tracked, or remediated appropriately.',
    source: 'human',
    category: SignalCategoryCode.SEC,
    areas: ['dependencies', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Known vulnerabilities affecting direct or transitive dependencies lack a suitable process for assessment, remediation or documented risk acceptance.',
    consequences:
        "- A reachable vulnerable dependency version can remain deployed after a known security advisory, exposing affected services to the advisory's specific attack preconditions.\n- Without a resolved-version inventory and ownership, teams can upgrade the wrong package or branch while leaving another runtime artifact on the affected version.\n- Blanket suppression of all advisories removes the audit trail for risk acceptance and makes subsequent fixes or mitigation verification unreliable.",
    detection:
        '**Large-stack advisory triage (Secure by Design, Chapter 14):** For services with many independently deployed dependency graphs, check that the repository/build inventory supports identifying deployed affected versions and assigning applicable advisories to owners. Verify available impact/exposure evidence and remediation tracking rather than promoting every scan warning to a production incident. An organization-wide aggregation dashboard is one operational option, not a code-review requirement for a small project.\nInspect resolved dependency versions and actual runtime bundles/containers rather than only manifest ranges. Match an advisory to its affected version range, execution platform and reachable vulnerable functionality; examine available mitigations, transitive ownership, upgrade compatibility and the recorded disposition. An open scan alert is an investigation lead, not proof that the vulnerability is exploitable in this deployment. Check whether applicable findings remain unowned, unassessed, unmitigated or indefinitely accepted without rationale. Distinguish security advisories from ordinary update notices and deprecation warnings. Where advisory data is unavailable, disclose the assessment limitation rather than claiming the dependency set is safe.',
    remediation:
        'Use a repeatable resolved-dependency inventory and ecosystem-appropriate advisory tools. Assign owners to applicable findings, then upgrade, replace, remove, isolate or otherwise mitigate affected code according to severity, reachability, exploit conditions and release risk. Verify that the fixed version is included in the deployed artifact and that relevant behavior remains compatible. Record bounded risk acceptance and re-evaluation triggers when a fix is unavailable; avoid blind forced upgrades that introduce unrelated regressions.',
    exceptions:
        '- Some advisories do not affect the actual deployed version, target platform, build artifact or reachable code path; record the evidence rather than silently ignoring the alert.\n- A compensating control or time-bounded, owned risk acceptance can be proportionate when no safe upgrade exists.\n- An advisory affecting development-only tooling does not automatically imply exposure in a production runtime, although CI or build-time compromise risk may still require assessment.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
