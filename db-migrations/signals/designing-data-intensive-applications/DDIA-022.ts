import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-022.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-consumers-observe-partially-produced-batch-results',
    name: 'Consumers Observe Partially Produced Batch Results',
    summary:
        'A batch workflow publishes or points readers at output files before all required tasks complete, allowing a failed run to expose a partial result as complete.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'backend'],
    problem:
        'A multi-stage data or index-building job writes into a dataset path that downstream readers treat as a completed version. If some tasks fail or are retried, readers can consume a mixture of old and new partitions or a truncated result without an explicit job-complete publication boundary.',
    consequences:
        '- Search indexes, exports, reports or materialized views can appear valid while records are missing or inconsistent.\n- Recovery may overwrite a good published dataset with a partially written replacement.',
    detection:
        '- Trace task output paths, success markers/manifests, job dependency configuration and downstream read-side version resolution.\n- Kill an output writer after only some partitions finish; verify whether consumer-facing pointers expose the incomplete attempt or continue to reference the previous successful version.\n- Check whether the orchestrator/storage format already supplies atomic table snapshots, job commit protocols or rollback of failed task output.',
    remediation:
        '- Write to immutable, run-specific staging locations; validate the complete output and publish a stable manifest/pointer or transactional table version only on successful completion.\n- Keep previous usable versions for rollback, make retries safe and ensure downstream stages wait for a validated completion signal.',
    exceptions:
        '- A deliberately streaming/incremental dataset explicitly permits intermediate visibility and has a different correctness contract.\n- Systems with proven atomic commit for generated artifacts satisfy this requirement without custom staging logic.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
