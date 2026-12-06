import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "server-action-mutation-without-object-authorization",
  "name": "Server Action Mutation Without Object Authorization",
  "summary": "A callable Next.js Server Action mutates or exposes protected resources without checking the caller's permissions for the target object inside the server-side execution path.",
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
  "problem": "UI or route-level visibility gates are treated as authorization, but an action endpoint can be invoked independently with attacker-supplied IDs and payloads. Authentication alone does not prove the caller owns or may edit the requested record.",
  "consequences": "A forged request could read or change another user's data, or perform an administrative operation, when upstream guards are absent or bypassed.",
  "detection": "Locate use-server actions that read or mutate protected entities; trace the authorization policy from the actual action call to resource ownership or role checks. Test direct invocation as an unauthorized user and with another user's object ID, without relying on hidden buttons.",
  "remediation": "Validate untrusted arguments, resolve session identity server-side, and enforce action- and object-level authorization before privileged access. Add negative integration tests for anonymous and cross-tenant calls; centralize checks only if every action path invokes them.",
  "exceptions": "A publicly callable action intentionally exposes only public data or actions and has been explicitly threat-modeled; even then rate limiting and input validation may be appropriate.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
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
