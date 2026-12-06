import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated human-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-form-data-lost-after-failed-submission',
    name: 'Form Data Lost After Failed Submission',
    summary:
        'A failed form submission resets or replaces user input, forcing users to re-enter information instead of correcting the problem.',
    source: 'human',
    category: 'UXP',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'After validation rejection, transient network failure, expired authorization, or other unsuccessful submit result, a form unmounts, resets uncontrolled inputs, overwrites draft state with initial values, or navigates away without preserving what the user entered. Error handling may recreate the form with a new component key, unconditionally call reset, or clear data before the outcome is known. The problem is lost draft content due to failure handling, not merely that the server returned an error.',
    consequences:
        'Users must repeat data entry, may lose long descriptions or attachments, and can abandon otherwise recoverable tasks. A temporary service problem becomes data loss. The mistake is often invisible in submit-success tests.',
    detection:
        'Populate realistic fields including multiline text, selections, long content and any attachments; force client and server validation failures plus network or authentication errors. Compare pre-submit and post-error values and whether focus, errors and retry actions remain usable. Inspect reset calls, controlled/uncontrolled default values, remount keys, route transitions, and submit completion paths. Distinguish a deliberately confirmed discard or successful form reset. Unsaved Changes Silently Discarded concerns navigation/dismissal outside the failed-submit path; avoid double reporting the same trigger.',
    recommendations:
        'Preserve the draft until confirmed success or explicit user discard; retain rejected values and associate validation errors with the relevant fields. Separate pending/failed/succeeded transitions and reset only on an outcome that warrants it. Make retry safe, handle session-expiry recovery appropriately, and regression-test validation, network failures and resubmission without clearing user input. Treat sensitive fields and uploads according to platform security constraints.',
    exceptions:
        'Successful submissions, explicit clear/reset commands, deliberate security-sensitive clearing, and forms where no meaningful input was lost need not retain every value. File inputs cannot always be restored programmatically; communicate any required re-selection rather than silently destroying other data.',
    supportingPublications: ['mdn-html-form-reset'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
