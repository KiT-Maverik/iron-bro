import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "error-triage-automation-suppresses-unverified-real-failures",
    "name": "Error Triage Automation Suppresses Unverified Real Failures",
    "category": "OBS",
    "areas": [
        "tooling",
        "agent-workflows",
        "frontend"
    ],
    "summary": "An automated error-triage rule archives or silences recent production issues based on title or superficial heuristics without confirming that the errors are non-actionable.",
    "problem": "Third-party stack frames, transient HTTP errors, low occurrence counts and browser API permission failures can indicate noise, but they can also hide actionable regressions. Rules that archive based only on a pattern without checking recency, users affected, in-app frames, recurrence and context may suppress important incidents. The Sentry skill treats borderline issues as skip and requires approval for archiving.",
    "consequences": "A newly introduced frontend or API regression may vanish from the active queue and alerting workflow, delaying investigation and potentially allowing user-facing failures to persist.",
    "detection": "Inspect triage bot logic, alert rules, archive API calls and manual approval gates. Trace each suppression reason to event volume, first/last seen time, affected users, stack ownership and related backend incidents. Replay known actionable and known-noise fixtures in dry-run mode; confirm uncertain cases are kept visible. Do not flag mere classification suggestions that never archive or suppress alerts.",
    "remediation": "Separate classification from irreversible or suppressive action; require explicit evidence thresholds, dry-run reporting or human approval for ambiguous cases. Prefer time-bound reversible suppression with re-escalation on recurrence, and add tests for recent in-app crashes and schema validation errors that must remain actionable.",
    "exceptions": "Verified synthetic traffic, confirmed external-extension noise or duplicate issues already actively tracked elsewhere may be safely suppressed with documented ownership and restoration criteria. Explicitly approved temporary silencing for incidents can be appropriate.",
    "tools": [
        "sentry"
    ],
    "source": "ai",
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-triage-frontend-issues"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/triage-frontend-issues/SKILL.md",
        "skills/triage-frontend-issues/references/archive-criteria.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
