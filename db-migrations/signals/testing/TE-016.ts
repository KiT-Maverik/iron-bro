import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-016.md; original ID TE-016. */
const signal = {
    slug: 'snapshot-overuse',
    name: 'Snapshot Overuse',
    summary: 'Large snapshots replace focused assertions of important behavior.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Tests rely on broad snapshots of rendered DOM, component trees or serialized objects as the main oracle for important behaviors, without specifying which observable properties are significant. Unrelated structural changes dominate the diff, so reviewing or updating a large snapshot becomes a substitute for examining a small set of explicit requirements.',
    consequences:
        'Harmless markup or ordering changes produce noisy approvals that obscure material regressions. Reviewers may bulk-update expected snapshots without recognizing altered text, role, permission or state; meanwhile important behavior can remain unasserted despite a passing snapshot. Large fixtures also add maintenance friction across component refactors.',
    detection:
        'Locate snapshot generation and update commands and inspect the actual saved snapshot diff for a representative feature change. Identify the user-visible behavior a test claims to verify: accessible role/name, navigation, validation message, output serialization or stable API schema. Confirm whether the snapshot meaningfully exposes that contract and whether a reviewer can distinguish important changes from irrelevant output. Investigate frequency of large snapshot updates and assertions executed alongside it. Do not flag compact, stable, explicitly reviewed fixtures such as a standardized serialized wire format merely because they use snapshot assertions.',
    remediation:
        'Replace behavior-critical expectations with focused semantic assertions (role, text, state transitions, errors and exact stable fields), retaining small snapshots only for contracts where holistic output comparison is intentional. Split oversized fixtures by meaningful boundary, normalize nondeterministic fields carefully and require human review of proposed snapshot updates. Validate the new test by deliberately changing an important behavior and ensuring it fails; verify a benign layout refactor no longer creates unrelated noise.',
    exceptions:
        'Golden files remain useful for compilers, code generators, API serialization and visually/structurally stable contracts with meaningful diffs. Snapshots can complement focused assertions when their scope is bounded and reviewers understand what is supposed to remain stable. A small snapshot with high regression value need not be replaced.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
