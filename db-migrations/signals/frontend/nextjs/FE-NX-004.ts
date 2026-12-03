import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/nextjs/FE-NX-004.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-nextjs-next-js-redirect-control-signal-is-swallowed-by-catch",
    "name": "Next.js Redirect Control Signal Is Swallowed by Catch",
    "summary": "A broad catch block intercepts the framework-thrown redirect control signal and prevents the intended navigation.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend",
        "backend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "nextjs"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "In the App Router, calling redirect() or permanentRedirect() throws a special framework control signal to terminate the current server flow and initiate navigation. If called inside a broad try/catch that treats every thrown value as an ordinary application failure and does not rethrow the framework signal, navigation is suppressed. The analogous notFound() control flow can be affected by inappropriate broad catches.",
    "consequences": "After a successful mutation, the user remains on the old route or receives a misleading generic error, even though the application already committed the operation. Tests that mock redirect() as a normal return can miss the issue.",
    "detection": "Locate redirect() calls inside server try/catch/finally flows, inspect catch behavior and test successful navigation with real framework semantics. Confirm that the catch absorbs the thrown control signal, rather than rethrowing it or explicitly using the framework-supported escape mechanism. A catch nearby is insufficient evidence when redirect runs outside its scope. Distinguish expected client event navigation through useRouter.",
    "remediation": "Do fallible data work within try/catch and perform redirect() after that block, so the framework control signal is not caught as an application error. When catch boundaries cannot be moved, preserve framework control exceptions using the documented version-supported approach while still handling ordinary failures. Test success, validation errors and unexpected failures separately.",
    "exceptions": "Client-side router.push/replace has different semantics and is not addressed by this signal. Redirects intentionally handled by another framework layer or correctly rethrown through catch are safe. Apply the exact Next.js version contract, particularly for experimental unstable_rethrow.",
    "supportingPublications": [
        "nextjs-docs-app-api-reference-functions-redirect",
        "nextjs-docs-app-api-reference-functions-unstable-rethrow"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
