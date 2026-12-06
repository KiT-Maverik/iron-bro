import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "server-action-mutation-without-object-authorization",
  "name": "Resource Operation Bypasses Object-Level Authorization",
  "summary": "A server endpoint resolves a client-supplied resource identifier but does not enforce caller permission for the actual object and requested action.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "nextjs"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Authentication or a page-level role check does not authorize access to arbitrary resource IDs. A server action, REST detail handler, related-object lookup, bulk mutation or Django REST Framework view can query an object and return or modify it without action-specific object permission enforcement. DRF get_object()/has_object_permission can be bypassed by direct ORM lookups; conversely a verified service or row-level policy may enforce authorization centrally. The failure requires a reachable unauthorized operation, not merely a missing inline if statement.",
  "consequences": "A caller knowing or guessing another user's object identifier may read, update or delete protected resources across account or tenant boundaries. Hidden UI controls do not prevent direct endpoint invocation.",
  "detection": "Choose an actual endpoint accepting a target ID and trace authentication, handler, ORM/data-access paths, middleware, service policies and the final response or mutation. For DRF inspect get_object, queryset and has_object_permission; for Server Actions inspect the invoked server handler. Exercise permitted and denied test identities against identical resource IDs, including related and bulk paths. Check for effective centralized or database authorization before reporting.",
  "recommendations": "Enforce permission for the resolved resource and requested operation before disclosing data or mutating state. Use consistent object scoping through guarded lookup/service or database policies, constrain client-controlled ownership fields, and add negative tests for read, update, delete, related access and bulk operations.",
  "exceptions": "Public resources, explicitly authorized cross-tenant administrative operations or verified centrally enforced object policies can make direct lookups legitimate. Do not infer a bypass from a particular framework API alone.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices",
    "getsentry-skill-django-access-review"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/server-auth-actions.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
