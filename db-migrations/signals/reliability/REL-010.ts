import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-010.md. No database-managed fields. */
const signal = {
    slug: 'unnecessary-server-session-creation-on-stateless-requests',
    name: 'Unnecessary Server Session Creation on Stateless Requests',
    summary:
        'Anonymous, cookie-less or error-path requests allocate durable server sessions even though their work does not require session state.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A server or middleware eagerly creates session state when processing a request that does not need it, such as a static/anonymous landing page, invalid legacy URL, bot fetch, or background request missing a session cookie. Each cookie-less request can create another session retained long after the client leaves.',
    consequences:
        '- Legitimate crawlers, broken clients, repeated reloads or unwanted traffic can multiply resident session count and memory pressure without creating useful user state.\n- Session replication and persistence may add CPU, network, database and storage cost to each unnecessary session; overload can persist until idle timeouts expire.',
    detection:
        '- Trace the session creation boundary: request routing, middleware, error handlers, page rendering and background endpoints. Verify whether reading a session implicitly creates it and which paths set session identifiers.\n- Reproduce a stateless request repeatedly without cookies and measure new session count, memory, TTL and replication traffic. Inspect CDN/static-response routes and whether 404s reach a session-creating application handler.\n- Confirm a path does not actually require per-visitor state. Do not conflate missing rate limits (SE-015) with eager session allocation; report separate issues only when independently actionable.',
    remediation:
        '- Create sessions lazily only for workflows that need server state. Serve static/anonymous and error responses without persistent session allocation where contracts allow.\n- Bound session storage and retention, handle cookie-less clients intentionally, and test repeated/bot-like request patterns. Keep abuse protection and queue admission controls as separate defenses.',
    exceptions:
        '- An anonymous flow may legitimately need state, anti-CSRF controls or continuity across requests; session creation is acceptable when bounded, purpose-driven and observed under expected loads.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
