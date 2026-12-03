import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-009.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-hardcoded-presentation-content",
    "name": "Hardcoded Presentation Content",
    "summary": "Localized content or shared design values are hardcoded in views against project conventions.",
    "source": "ai",
    "category": "MNT",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A production view embeds user-facing language or cross-screen presentation values directly in component source even though the application has a defined translation catalog, semantic token system or shared theme contract. The literal duplicates a value that must vary by locale, brand, theme or accessibility mode and can no longer be managed through the declared source of truth.",
    "consequences": "Locale updates and design changes require manual edits across views, so translations or contrast-sensitive values drift. Reviewers cannot reliably determine which literal is intentional technical data and which is a missed localization or theming contract. Multiple hardcoded fallback strings can also undermine missing-key detection.",
    "detection": "Inspect visible text, accessibility labels, validation messages, dates/numbers, colors, spacing and typography in affected production views. Check the actual i18n and theme conventions, permitted exceptions, and whether each value is intended to vary. Compare equivalent screens/locales/theme modes, then identify missing catalog keys or semantic tokens with concrete user impact. Do not treat test fixtures, protocol constants, brand names, examples, generated content, or values intentionally fixed by spec as localization failures.",
    "remediation": "Move translatable strings and plural/date/number formatting into canonical localization resources, with stable semantic keys and fallback policy; reuse design tokens for values shared across views or themes. Preserve runtime interpolation, screen-reader context and design intent. Add relevant locale/theme regression checks and avoid introducing a token for every harmless one-off numeric value.",
    "exceptions": "Technical identifiers, product trademarks, deliberately fixed text, source examples, temporary prototypes, and genuinely local one-off values can remain literals where the project's documented contract permits them. Do not replace correctly scoped CSS values solely to maximize token count.",
    "supportingPublications": null,
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
