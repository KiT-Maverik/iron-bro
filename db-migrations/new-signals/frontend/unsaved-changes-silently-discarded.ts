import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated human-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-unsaved-changes-silently-discarded',
    name: 'Unsaved Changes Silently Discarded',
    summary:
        'A supported editing workflow discards a meaningful unsaved draft during navigation, dismissal, or context switching without warning or reliable recovery.',
    source: 'human',
    category: 'RLB',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A form, document editor, settings page, modal, or multi-step flow allows users to make meaningful changes, but route changes, Back/Forward, closing, logout, entity switching, or losing the editing context silently replaces or drops the draft. The UI has neither an appropriate save/autosave model nor a usable warning, recovery, or deliberate-discard contract. A generic browser beforeunload handler alone does not cover same-page SPA transitions and is unreliable on mobile.',
    consequences:
        'Users lose minutes or hours of work, unknowingly believe changes were saved, or cannot recover after an accidental navigation. Editor trust erodes; the failure can happen without any network or submission error.',
    detection:
        'Identify workflows with meaningful unsaved user edits. Modify content and exercise supported navigation links, browser history, route changes, modal dismissal, record switches, refresh and relevant page lifecycle events. Verify actual persistence, warning/confirmation, or recoverable draft. Inspect dirty-state detection and whether async autosave was committed before navigation. Do not flag transient search filters, disposable toggles, successfully persisted edits, or flows whose contract explicitly states intentional discard. Distinguish from form-data loss caused specifically by a failed submission.',
    recommendations:
        'Implement a deliberate draft lifecycle: reliable autosave with clear status, navigation guards and confirmation for meaningful dirty state, or recoverable draft storage when appropriate. Handle client-side route transitions separately from page unload; do not rely solely on beforeunload, especially on mobile. Restore or discard only with a documented user decision, avoid blocking innocuous navigation, and consider privacy and retention limits for stored drafts.',
    exceptions:
        'Ephemeral changes that can be recreated trivially, intentionally destructive workflows with explicit confirmation, and reliably autosaved applications can have no additional guard. Warnings on every minor local state change are intrusive and not required.',
    supportingPublications: ['mdn-window-beforeunload'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
