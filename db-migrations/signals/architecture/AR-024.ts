import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'critical-persistence-depends-on-unreliable-shutdown-events',
    name: 'Critical Persistence Depends on Unreliable Shutdown Events',
    summary:
        'The only durability path for important user changes depends on shutdown or termination callbacks that the runtime may never deliver.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An application accumulates user-authored or business-critical changes in volatile memory, but persists them only in a terminal callback (for example \`unload\`, \`beforeunload\` or \`pagehide\`). The callback is effectively the single commit point. Browsers can freeze or discard tabs and mobile operating systems can terminate processes without running those handlers. Attempting new asynchronous work during termination is also unreliable. The engineering problem is the _durability contract_, not the existence of any particular lifecycle listener.`,
    consequences: `A user can complete a meaningful editing workflow and lose all changes when the tab or application is discarded, the device runs out of memory, the browser crashes or the operating system kills the process. An \`unload\` listener can additionally make the page ineligible for the back/forward cache in some browsers and slow history navigation. That secondary performance risk is specific to \`unload\`; it should not be attributed indiscriminately to \`pagehide\` or conditionally registered \`beforeunload\` handlers. The flaw can remain invisible in normal close-tab tests that happen to dispatch the event.`,
    detection: `Start with the user-visible durability promise (automatic recovery, explicit Save, or intentionally disposable draft). Locate the state owner, edit handler, persistence trigger, storage adapter and success/acknowledgment path; cite those code locations in a finding. Trace each important mutable value from its edit event through the persistence pipeline. Establish where the first durable write or acknowledged remote commit happens and whether it occurs independently of page termination. Identify any single final callback that is required for correctness; examine debounce timers, queued promises, explicit save buttons, background sync, IndexedDB/local storage and server acknowledgments. Review realistic scenarios: edit, switch apps, background or discard tab, restore, crash/restart, and network interruption. Report the signal when an important **acknowledged or expected-to-survive** change can remain only volatile until an unreliable terminal event, and identify the missing independent commit path. Do not confuse an in-memory queue, a scheduled debounce, or a launched but unconfirmed network request with a durable commit; likewise, do not flag an explicit-save form solely because unsubmitted edits are disposable under its stated contract. Do not flag \`unload\` syntax alone or assume all transient UI state requires durability. If reporting a separate bfcache concern, distinguish \`unload\` listeners from bfcache-compatible \`pagehide\` handlers and conditional \`beforeunload\` warnings; a performance concern alone does not confirm this durability signal.`,
    remediation: `Define an explicit durability policy matching the value of the data: persist or queue meaningful edits during normal operation (on commit, controlled autosave, or durable local journal), acknowledge completion honestly, and provide retry/conflict/recovery semantics where needed. For small final best-effort telemetry or save flushes, consider \`visibilitychange\` when the page becomes hidden and appropriate delivery APIs, but never treat that as a guarantee against crash/discard. Use \`pagehide\` for lifecycle cleanup or best-effort work when relevant, not as the sole persistence guarantee. Test mid-edit interruption and restore, including mobile and offline behavior.`,
    exceptions: `Ephemeral hover state, temporary input drafts explicitly described as disposable, nonessential analytics and forms whose UX clearly requires an explicit Save action may not need continuous persistence. A beforeunload confirmation may be justified _only while there are unsaved changes_, but the dialog does not itself guarantee durability. Some products intentionally accept possible data loss for a documented trade-off; record that context rather than mandating an expensive autosave system.`,
    supportingPublications: [
        'agent05-developer-web-platform-page-lifecycle-api-196812g',
        'agent05-web-articles-bfcache-12qluqw',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
