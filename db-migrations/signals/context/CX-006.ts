import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-006.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'unversioned-external-instructions',
    name: 'Unversioned External Instructions',
    summary: 'External changing skills make historical agent review behavior hard to reproduce.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An agent workflow loads instructions, policies, or procedures from mutable remote URLs, floating branches, or latest-version packages without preserving the exact content or revision used for a consequential run. When the external text changes, the resulting review or implementation decision cannot be reconstructed from repository history alone.',
    consequences:
        'Historical review and release outcomes become difficult to audit because a remote instruction may have changed independently of the target code. Repeated runs against the same commit can follow different procedures, and an unreviewed update can silently shift workflow or permission boundaries.',
    detection:
        'Inspect durable agent bootstrap scripts, tool configuration, remote document loaders, and CI steps. Identify which external references affect required behavior; check for commit hashes, version locks, content digests, or archived snapshots attached to run metadata. On a reproducible or audited workflow, show that the content can change without a recorded provenance change. Do not treat a mutable URL as failure if the fetched bytes and revision are archived or if intentionally live guidance is part of the declared contract.',
    remediation:
        'For consequential dependencies, pin a reviewed release or immutable commit, verify a content digest, or retain the fetched instruction text and resolution metadata in the run record. Define how and when updates are approved and tested. Apply lighter controls to informal or exploratory guidance where strict replay is unnecessary.',
    exceptions:
        'Exploratory research and intentionally live policy sources can reasonably use current remote content. A pin alone does not guarantee a correct or safe instruction; distinguish provenance and reproducibility from editorial approval.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
