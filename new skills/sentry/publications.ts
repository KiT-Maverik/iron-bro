import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Pinned upstream skill documents. Draft metadata; no production registration. */
export const sentryPublicationSeeds = [
    {
        "slug": "getsentry-skill-gha-security-review",
        "type": "article",
        "title": "Sentry Skills — GitHub Actions Security Review",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/gha-security-review/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-django-access-review",
        "type": "article",
        "title": "Sentry Skills — Django Access Review",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/django-access-review/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-django-perf-review",
        "type": "article",
        "title": "Sentry Skills — Django Perf Review",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/django-perf-review/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-secret-serialization",
        "type": "article",
        "title": "Sentry Skills — Secret Serialization",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/secret-serialization/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-document-api-endpoint",
        "type": "article",
        "title": "Sentry Skills — Document API Endpoint",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/document-api-endpoint/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-security-review",
        "type": "article",
        "title": "Sentry Skills — Security Review",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/security-review/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-triage-frontend-issues",
        "type": "article",
        "title": "Sentry Skills — Triage Frontend Issues",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/triage-frontend-issues/SKILL.md",
        "publisher": "Sentry"
    },
    {
        "slug": "getsentry-skill-skill-scanner",
        "type": "article",
        "title": "Sentry Skills — Skill Scanner",
        "url": "https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/skill-scanner/SKILL.md",
        "publisher": "Sentry"
    }
] as const satisfies readonly PublicationSeed[];
