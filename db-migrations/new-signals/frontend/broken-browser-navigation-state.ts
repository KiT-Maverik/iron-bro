import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-broken-browser-navigation-state',
    name: 'Broken Browser Navigation State',
    summary:
        'State that should survive deep links or browser navigation is kept outside the route/history contract, so Back, Forward, or direct URLs reproduce the wrong view.',
    source: 'ai',
    category: 'CRS',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A route's user-meaningful navigational state—such as selected record, committed search query, filters, pagination, or active workflow step—exists only in transient local state even though the product promises shareable links, reload continuity, or browser Back/Forward navigation. Alternatively, URL changes and rendered state diverge, creating misleading history entries or stale UI. The problem is a violated navigation contract, not the general requirement to put all UI state in a URL.",
    consequences:
        'Back restores the wrong results, a copied link opens an unrelated view, refresh loses an important selection, and users cannot return to a previous workflow step predictably. Browser history becomes misleading and support/debugging reproduction is harder.',
    detection:
        'Identify a supported deep-link or history requirement, then change relevant state, navigate away and back, use browser Forward, reload, and open a copied link in a new session. Compare URL/path/search params/history entries with rendered state and backend data. Inspect router integration, push versus replace behavior, defaults, serialization, and invalid/stale query values. Confirm a concrete mismatch in promised navigation behavior. Do not demand URL persistence for transient hover, typing-in-progress, open tooltips, or security-sensitive internal state.',
    recommendations:
        'Give navigable state a consistent owner in route segments, search params, or supported router state and derive the view from the current history entry. Use push for meaningful destinations and replace for ephemeral edits where appropriate. Validate/normalize URL state, avoid infinite URL↔state synchronization loops, and test Back/Forward, reload, links and invalid input. Preserve accessibility and privacy when encoding values.',
    exceptions:
        'Truly ephemeral presentation state, private unshareable drafts, and applications with intentionally bounded history semantics need not be URL-backed. Do not rewrite a working state model just to serialize every local variable.',
    supportingPublications: ['mdn-history-api'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
