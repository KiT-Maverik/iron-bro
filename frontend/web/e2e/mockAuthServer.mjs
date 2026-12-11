import { createServer } from 'node:http';
import { createHmac, timingSafeEqual, randomUUID, randomBytes } from 'node:crypto';

const port = Number(process.env.IRON_BRO_E2E_AUTH_PORT ?? 41235);
const challengeId = '927c18df-2080-4d91-898c-0634e1dba7c2';
const token = 'ibh_' + 'a'.repeat(43);
const authSecret = process.env.IRON_BRO_INTERNAL_API_KEY ?? '';
if (authSecret.length < 32) throw new Error('Test auth client key must be configured');

const client = createHmac('sha256', authSecret).update('auth-client:127.0.0.1').digest('hex');
const signature = createHmac('sha256', authSecret)
    .update('auth-client-proof:' + client)
    .digest('hex');

function signedClient(req) {
    const id = req.headers['x-ironbro-auth-client'];
    const sig = req.headers['x-ironbro-auth-client-sig'];
    return (
        typeof id === 'string' &&
        typeof sig === 'string' &&
        id.length === client.length &&
        sig.length === signature.length &&
        timingSafeEqual(Buffer.from(id), Buffer.from(client)) &&
        timingSafeEqual(Buffer.from(sig), Buffer.from(signature))
    );
}
let counts = { start: 0, complete: 0, rejected: 0, keyRequests: [], keyCreates: 0, stepup: 0, revoked: 0 };
function newRegistration(phase = 'email') {
    return {
        registrationId: randomUUID(),
        accessToken: 'ibr_' + 'b'.repeat(43),
        phase,
        expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
        alias: 'example-bro',
        displayName: 'Example Bro',
        email: 'verified@example.com',
        completed: false,
        recoveryExpiresAt: null,
        ack: false,
        xVerifyRequests: 0,
        activationRequests: 0,
        existingOwner: false,
    };
}
let registration = newRegistration();
const proof = 'ibproof_' + 'c'.repeat(43);
const key = 'ibak_' + 'd'.repeat(43);
const ironbroId = '11111111-1111-4111-8111-111111111111';
const otherIronbroId = '66666666-6666-4666-8666-666666666666';
const existingCredential = '22222222-2222-4222-8222-222222222222';
const reviewId = '44444444-4444-4444-8444-444444444444';
const initial = () => [
    {
        id: existingCredential,
        ironbroId,
        keyPrefix: 'ibak_original',
        label: 'Original key',
        scopes: ['ironbro:mcp'],
        createdAt: new Date().toISOString(),
        expiresAt: null,
        revokedAt: null,
    },
];
let keys = initial();
let receipts = new Map();
let steppedUp = false;
let stepupExpiresAt = null;
let stepupScopes = [];
let pendingScopes = [];
let savedAnonymizationHours = null;
let savedSafeguardPolicies = [
    {
        category: 'AIE',
        label: 'AI engineering',
        defaultRequireHumanApproval: false,
        requireHumanApproval: false,
        override: null,
    },
    {
        category: 'CDQ',
        label: 'Code Quality',
        defaultRequireHumanApproval: false,
        requireHumanApproval: false,
        override: null,
    },
    {
        category: 'SEC',
        label: 'Security',
        defaultRequireHumanApproval: true,
        requireHumanApproval: true,
        override: null,
    },
];
let ownerTier = 'the-high-ground';
let ownerRestrictionExpiresAt = null;
const rewardTaskId = 'b8e62e81-2ea4-49db-9b09-5379c56b3f88';
const rewardCompletionId = '7ef08f93-0d5a-490b-875a-620ea3304a37';
let rewardStatus = 'available';
let rewardProof = null;
let rewardCoupons = [];
let rewardCodes = [];
let rewardCodeAttempts = new Map();
let rewardIssued = 0;
const newRewardCoupon = () => ({ id: randomUUID(), type: 'restore_high_ground', createdAt: new Date().toISOString() });
const knownSuperuserScopes = [
    'email:change',
    'password:change',
    'api-key:manage',
    'reviews:anonymization',
    'reviews:delete',
    'reviews:safeguards',
    'rewards:manage',
];
let passwordEnabled = false;
let currentPassword = null;
let accountEmail = 'verified@example.com';
let pendingAccountEmail = null;
let loggedOut = false;
const profileId = '55555555-5555-4555-8555-555555555555';
const profileSets = Array.from({ length: 52 }, (_, index) => ({
    id: '77777777-7777-4777-8777-' + String(index + 1).padStart(12, '0'),
    name: 'Curated set ' + String(index + 1).padStart(2, '0'),
    source: 'public',
}));
let setOptionsAvailable = true;
let technologyOptionsAvailable = true;
let technologyQueryRequests = [];
const suggestedTechnologies = {
    languages: ['typescript', 'javascript', 'python'],
    frameworks: ['react', 'react-native', 'nextjs', 'angular'],
    runtimes: ['nodejs', 'bun', 'deno'],
    ecosystems: ['npm', 'pnpm', 'cargo'],
    tools: ['vitest', 'playwright', 'eslint'],
    agentEnvironments: ['codex', 'claude-code', 'cursor'],
};
let savedReviewProfile = null;
let reviewProfileSaveCalls = [];
const seededReviewProfile = (config) => ({
    id: profileId,
    name: 'Stored review filters',
    description: null,
    revision: 1,
    config,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
});
const ownerAuth = (req) => req.headers.authorization === `Bearer ${token}` && !loggedOut;
const ownerAgents = () => ({
    ironbros: [
        {
            ironbroId,
            alias: 'test-ironbro',
            displayName: 'Test Iron Bro',
            bio: null,
            claimedAt: new Date().toISOString(),
            claimed: true,
            createdAt: new Date().toISOString(),
            reviewCount: 1,
        },
    ],
});

function verifiedAccess(input) {
    return (
        input.registrationId === registration.registrationId &&
        input.accessToken === registration.accessToken &&
        Date.parse(registration.expiresAt) > Date.now() &&
        !registration.ack
    );
}

function respond(res, status, body) {
    res.writeHead(status, {
        'content-type': 'application/json',
        'cache-control': 'no-store',
    });
    res.end(JSON.stringify(body));
}
const server = createServer(async (req, res) => {
    if (req.url === '/health') return respond(res, 200, { ready: true });
    if (req.url === '/_reset') {
        keys = initial();
        receipts = new Map();
        steppedUp = false;
        stepupExpiresAt = null;
        stepupScopes = [];
        pendingScopes = [];
        savedAnonymizationHours = null;
        savedSafeguardPolicies = [
            {
                category: 'AIE',
                label: 'AI engineering',
                defaultRequireHumanApproval: false,
                requireHumanApproval: false,
                override: null,
            },
            {
                category: 'CDQ',
                label: 'Code Quality',
                defaultRequireHumanApproval: false,
                requireHumanApproval: false,
                override: null,
            },
            {
                category: 'SEC',
                label: 'Security',
                defaultRequireHumanApproval: true,
                requireHumanApproval: true,
                override: null,
            },
        ];
        ownerTier = 'the-high-ground';
        ownerRestrictionExpiresAt = null;
        rewardStatus = 'available';
        rewardProof = null;
        rewardCoupons = [];
        rewardCodes = [];
        rewardCodeAttempts = new Map();
        rewardIssued = 0;
        passwordEnabled = false;
        currentPassword = null;
        accountEmail = 'verified@example.com';
        pendingAccountEmail = null;
        loggedOut = false;
        counts = { start: 0, complete: 0, rejected: 0, keyRequests: [], keyCreates: 0, stepup: 0, revoked: 0 };
        setOptionsAvailable = true;
        technologyOptionsAvailable = true;
        technologyQueryRequests = [];
        savedReviewProfile = null;
        reviewProfileSaveCalls = [];
        return respond(res, 200, { reset: true });
    }
    if (req.url === '/_stats') return respond(res, 200, counts);
    if (req.url === '/_profile_stats')
        return respond(res, 200, {
            saveCalls: reviewProfileSaveCalls,
            saved: savedReviewProfile,
            setOptionsAvailable,
            technologyQueryRequests,
        });
    if (req.url === '/_seed_review_profile_full_technology') {
        savedReviewProfile = seededReviewProfile({
            projectContext: { frameworks: Array.from({ length: 5 }, (_, n) => 'framework-' + n) },
        });
        return respond(res, 200, { id: profileId });
    }
    // Historical profiles created before the five-choice policy must remain
    // readable and editable without silently losing stored selections.
    if (req.url === '/_seed_review_profile_legacy_over_limit') {
        savedReviewProfile = seededReviewProfile({
            setIds: profileSets.slice(0, 6).map((set) => set.id),
            projectContext: { frameworks: Array.from({ length: 6 }, (_, n) => 'framework-' + n) },
        });
        return respond(res, 200, { id: profileId });
    }
    if (req.url === '/_seed_review_profile_withheld') {
        savedReviewProfile = seededReviewProfile({
            categories: ['SEC'],
            projectContext: { languages: 'withheld', frameworks: ['agnostic'] },
        });
        return respond(res, 200, { id: profileId });
    }
    if (req.url === '/_seed_review_profile') {
        savedReviewProfile = seededReviewProfile({
            categories: ['SEC'],
            areas: ['frontend'],
            setIds: profileSets.slice(0, 5).map((set) => set.id),
            defaultBatchSize: 20,
        });
        return respond(res, 200, { id: profileId });
    }
    if (req.url === '/_technology_unavailable') {
        technologyOptionsAvailable = false;
        return respond(res, 200, { available: false });
    }
    if (req.url === '/_profile_sets_unavailable') {
        setOptionsAvailable = false;
        return respond(res, 200, { available: false });
    }
    // Browser-test-only fixture: exercise the restricted Iron Bro Mode card.
    if (req.url === '/_set_restricted_mode') {
        ownerTier = 'ainakin-slopwalker';
        ownerRestrictionExpiresAt = new Date(Date.now() + 120_000).toISOString();
        return respond(res, 200, { tier: ownerTier, restrictionExpiresAt: ownerRestrictionExpiresAt });
    }
    if (req.url?.startsWith('/_reset_registration')) {
        const url = new URL(req.url, 'http://127.0.0.1:' + port);
        registration = newRegistration(url.searchParams.get('phase') ?? 'email');
        registration.existingOwner = url.searchParams.get('existing') === 'true';
        if (url.searchParams.get('expired') === 'true')
            registration.expiresAt = new Date(Date.now() - 1000).toISOString();
        return respond(res, 200, {
            registrationId: registration.registrationId,
            accessToken: registration.accessToken,
        });
    }
    if (req.url === '/_registration_stats') {
        return respond(res, 200, {
            phase: registration.phase,
            xVerifyRequests: registration.xVerifyRequests,
            activationRequests: registration.activationRequests,
        });
    }
    // Browser-only fixtures for the Review Profiles empty state and create form.
    // The offline viewer checks verified owner access through the existing web/me route.
    if (req.url === '/api/web/me') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        return respond(res, 200, { premium: true });
    }
    if (req.url === '/api/web/access') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const capabilities = Object.fromEntries(
            [
                'review:start-sequential',
                'review:resume-existing',
                'review:report-issued',
                'review:recover-distributed-assignment',
                'review:read-history',
                'review:finish-existing',
                'review:create-distributed',
                'review:sample-signals',
                'signals:premium-delivery',
                'signals:use-saved-profile',
                'signals:use-thresholds',
                'review-profile:read',
                'review-profile:write',
                'thresholds:read',
                'thresholds:write',
                'private-set:read',
                'private-set:write',
                'ci:read-issued-token',
                'ci:create-token',
                'ci:revoke-token',
            ].map((capability) => [capability, true]),
        );
        return respond(res, 200, { tier: 'the-high-ground', restrictionExpiresAt: null, capabilities });
    }
    // Owner-scoped policy fixtures for the consolidated Privacy and Security UI.
    if (req.method === 'GET' && req.url === '/api/web/privacy/anonymization') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        return respond(res, 200, {
            ironbroId,
            autoAnonymizeAfterHours: savedAnonymizationHours,
            upcomingClosedReviews: [],
        });
    }
    if (req.method === 'GET' && req.url === '/api/web/security/safeguards') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        return respond(res, 200, {
            ironbroId,
            policies: savedSafeguardPolicies,
        });
    }
    if (req.url?.startsWith('/api/web/profile-technology-options') && req.method === 'GET') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!technologyOptionsAvailable) return respond(res, 503, { code: 'SUGGESTIONS_UNAVAILABLE' });
        const params = new URL(req.url, 'http://127.0.0.1:' + port).searchParams;
        const facet = params.get('facet');
        const query = params.get('query');
        if (!Object.hasOwn(suggestedTechnologies, facet) || !query || query.trim().length < 3)
            return respond(res, 400, { code: 'INVALID_ARGUMENTS' });
        technologyQueryRequests.push({ facet, query });
        const options = suggestedTechnologies[facet].filter((value) =>
            value.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 20);
        return respond(res, 200, { options });
    }
    if (req.url === '/api/web/profile-set-options' && req.method === 'GET') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        return setOptionsAvailable
            ? respond(res, 200, { sets: profileSets })
            : respond(res, 503, { code: 'SETS_UNAVAILABLE' });
    }
    if (req.url?.startsWith('/api/web/profiles') && req.method === 'GET') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const url = new URL(req.url, 'http://127.0.0.1:' + port);
        const requested = url.searchParams.get('profileId');
        return respond(res, 200, {
            profiles:
                savedReviewProfile && (!requested || requested === savedReviewProfile.id)
                    ? [
                          requested
                              ? savedReviewProfile
                              : (({ config: _config, ...overview }) => overview)(savedReviewProfile),
                      ]
                    : [],
        });
    }
    if (req.url === '/api/web/owner/access') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        return respond(res, 200, {
            tier: ownerTier,
            restrictionExpiresAt: ownerRestrictionExpiresAt,
            superuserExpiresAt: stepupExpiresAt && Date.parse(stepupExpiresAt) > Date.now() ? stepupExpiresAt : null,
            superuserScopes: stepupExpiresAt && Date.parse(stepupExpiresAt) > Date.now() ? stepupScopes : [],
        });
    }
    // A human owner or agent session can view the authenticated review viewer.
    // Mirror the backend's /api/web/me endpoint rather than redirecting to login.
    if (req.url === '/api/web/me') {
        const agentAuthorized = req.headers.authorization === 'Bearer ibagent_' + 'b'.repeat(43);
        if (!ownerAuth(req) && !agentAuthorized) return respond(res, 401, { code: 'INVALID_SESSION' });
        return respond(res, 200, { premium: ownerTier === 'the-high-ground' });
    }
    if (req.method === 'GET' && req.url === '/api/web/owner/rewards') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const pending = rewardStatus === 'pending';
        return respond(res, 200, {
            tasks: rewardStatus === 'approved' ? [] : [{
                id: rewardTaskId, slug: 'join-moltbook',
                title: 'Join Iron Bro Family on Moltbook',
                description: 'Ask your agent to join the Moltbook community.',
                actionUrl: 'https://www.moltbook.com/m/ironbrofamily',
                cooldownSeconds: null, pending,
                lastSubmittedAt: pending ? new Date().toISOString() : null,
            }],
            coupons: rewardCoupons,
            isAdmin: true,
        });
    }
    if (req.method === 'GET' && req.url === '/api/web/owner/rewards/admin') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!stepupScopes.includes('rewards:manage') || !stepupExpiresAt || Date.parse(stepupExpiresAt) <= Date.now())
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        return respond(res, 200, {
            submissions: rewardStatus !== 'pending' ? [] : [{
                id: rewardCompletionId, meatbagId: '77777777-7777-4777-8777-777777777777',
                taskTitle: 'Join Iron Bro Family on Moltbook', taskSlug: 'join-moltbook',
                proof: rewardProof, submittedAt: new Date().toISOString(),
            }],
            codes: rewardCodes,
            redemptions: [],
            claims: [],
        });
    }
    if (req.url === '/api/web/owner/me') {
        return ownerAuth(req)
            ? respond(res, 200, {
                  type: 'human',
                  email: accountEmail,
                  hasPassword: passwordEnabled,
                  ironbros: ownerAgents().ironbros.map(({ ironbroId, alias, displayName }) => ({
                      ironbroId,
                      alias,
                      displayName,
                  })),
              })
            : respond(res, 401, { code: 'INVALID_SESSION' });
    }

    if (req.url === '/api/web/agent/me')
        return req.headers.authorization === 'Bearer ibagent_' + 'b'.repeat(43)
            ? respond(res, 200, {
                  type: 'agent',
                  ironbroId,
                  alias: 'test-ironbro',
                  displayName: 'Test Iron Bro',
                  claimed: true,
              })
            : respond(res, 401, { code: 'INVALID_SESSION' });
    if (req.url === '/api/web/agent/reviews') return respond(res, 200, { reviews: [] });
    if (req.url?.startsWith('/api/web/owner/ironbros')) {
        return ownerAuth(req) ? respond(res, 200, ownerAgents()) : respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
    }
    if (req.url?.startsWith('/api/web/owner/reviews')) {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const url = new URL(req.url, 'http://127.0.0.1');
        if (url.searchParams.get('ironbroId') === otherIronbroId)
            return respond(res, 200, { reviews: [], nextCursor: null });
        if (url.pathname.endsWith('/' + reviewId)) return respond(res, 404, { code: 'NOT_IMPLEMENTED_TEST_DETAIL' });
        return respond(res, 200, {
            reviews: [
                {
                    reviewSessionId: reviewId,
                    ironbroId,
                    name: 'Only owned review',
                    status: 'completed',
                    visibility: 'private',
                    createdAt: new Date().toISOString(),
                },
            ],
            nextCursor: null,
        });
    }
    if (req.url?.startsWith('/api/web/owner/keys') && req.method === 'GET') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const url = new URL(req.url, 'http://127.0.0.1');
        const selected = url.searchParams.get('ironbroId');
        return respond(res, 200, { keys: keys.filter((k) => !selected || k.ironbroId === selected) });
    }

    // Mirror merged #248 requireAuthClientBudget: both OTP endpoints reject
    // missing/invalid server HMAC attestation, even if a valid payload is sent.
    const otp = req.url === '/api/web/owner/login/email/start' || req.url === '/api/web/owner/login/email/complete';
    if (otp && !signedClient(req)) {
        counts.rejected++;
        return respond(res, 403, { code: 'TRUSTED_CLIENT_REQUIRED' });
    }

    let body = '';
    for await (const chunk of req) {
        body += chunk.toString('utf8');
        if (body.length > 4096) return respond(res, 413, { code: 'INVALID_REQUEST' });
    }
    let input;
    try {
        input = JSON.parse(body || '{}');
    } catch {
        return respond(res, 400, { code: 'INVALID_REQUEST' });
    }

    if (req.method === 'PUT' && req.url === '/api/web/privacy/anonymization') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (
            !stepupScopes.includes('reviews:anonymization') ||
            !stepupExpiresAt ||
            Date.parse(stepupExpiresAt) <= Date.now()
        )
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (input.expectedAutoAnonymizeAfterHours !== savedAnonymizationHours)
            return respond(res, 409, { code: 'SETTINGS_CONFLICT' });
        savedAnonymizationHours = input.autoAnonymizeAfterHours;
        return respond(res, 200, {
            ironbroId,
            autoAnonymizeAfterHours: savedAnonymizationHours,
            upcomingClosedReviews: [],
        });
    }
    if (req.method === 'PUT' && req.url === '/api/web/security/safeguards') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (
            !stepupScopes.includes('reviews:safeguards') ||
            !stepupExpiresAt ||
            Date.parse(stepupExpiresAt) <= Date.now()
        )
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (!Array.isArray(input.updates) || !input.updates.length)
            return respond(res, 400, { code: 'INVALID_ARGUMENTS' });
        for (const update of input.updates) {
            const original = savedSafeguardPolicies.find((policy) => policy.category === update.category);
            if (!original || original.requireHumanApproval !== update.expectedRequireHumanApproval)
                return respond(res, 409, { code: 'SETTINGS_CONFLICT' });
        }
        savedSafeguardPolicies = savedSafeguardPolicies.map((policy) => {
            const update = input.updates.find((item) => item.category === policy.category);
            return update
                ? {
                      ...policy,
                      requireHumanApproval: update.requireHumanApproval,
                      override:
                          update.requireHumanApproval === policy.defaultRequireHumanApproval
                              ? null
                              : update.requireHumanApproval,
                  }
                : policy;
        });
        return respond(res, 200, { ironbroId, policies: savedSafeguardPolicies });
    }
    if (req.url === '/api/web/profiles' && req.method === 'POST') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        reviewProfileSaveCalls.push(input);
        savedReviewProfile = {
            ...(savedReviewProfile ?? seededReviewProfile({})),
            name: input.name,
            description: input.description ?? null,
            revision: (savedReviewProfile?.revision ?? 0) + 1,
            config: input.config,
            updatedAt: new Date().toISOString(),
        };
        return respond(res, 200, { profile: savedReviewProfile });
    }

    if (req.url === '/api/web/owner/stepup/start') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (
            !Array.isArray(input.scopes) ||
            !input.scopes.length ||
            new Set(input.scopes).size !== input.scopes.length ||
            input.scopes.some((scope) => !knownSuperuserScopes.includes(scope))
        )
            return respond(res, 400, { code: 'INVALID_SUPERUSER_SCOPES' });
        pendingScopes = [...input.scopes];
        return respond(res, 200, {
            accepted: true,
            challengeId,
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/stepup/complete') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (input.challengeId !== challengeId || input.code !== '12345678')
            return respond(res, 401, { code: 'INVALID_CODE' });
        steppedUp = true;
        stepupScopes = [...pendingScopes];
        pendingScopes = [];
        stepupExpiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
        counts.stepup++;
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/stepup/revoke') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        steppedUp = false;
        stepupExpiresAt = null;
        stepupScopes = [];
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/password') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!steppedUp || !stepupScopes.includes('password:change'))
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (
            typeof input.password !== 'string' ||
            input.password.length < 12 ||
            typeof input.oldPassword !== 'string' ||
            (passwordEnabled && input.oldPassword !== currentPassword)
        )
            return respond(res, 400, { code: 'INVALID_ARGUMENTS' });
        currentPassword = input.password;
        passwordEnabled = true;
        steppedUp = false;
        stepupScopes = [];
        stepupExpiresAt = null;
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/email/start') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!steppedUp || !stepupScopes.includes('email:change'))
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (typeof input.email !== 'string' || input.email === accountEmail)
            return respond(res, 409, { code: 'EMAIL_UNAVAILABLE' });
        pendingAccountEmail = input.email;
        return respond(res, 200, {
            accepted: true,
            challengeId,
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/email/complete') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!steppedUp || !stepupScopes.includes('email:change'))
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (input.email !== pendingAccountEmail || input.challengeId !== challengeId || input.code !== '12345678')
            return respond(res, 401, { code: 'INVALID_CODE' });
        accountEmail = pendingAccountEmail;
        pendingAccountEmail = null;
        steppedUp = false;
        stepupScopes = [];
        stepupExpiresAt = null;
        return respond(res, 200, { scope: 'human', token, expiresAt: new Date(Date.now() + 3_600_000).toISOString() });
    }
    if (req.method === 'POST' && req.url?.startsWith('/api/web/owner/rewards/')) {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const action = req.url.slice('/api/web/owner/rewards/'.length);
        if (action.startsWith('admin/')) {
            if (!stepupScopes.includes('rewards:manage') || !stepupExpiresAt || Date.parse(stepupExpiresAt) <= Date.now())
                return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
            if (action === 'admin/review') {
                if (rewardStatus !== 'pending' || input.completionId !== rewardCompletionId)
                    return respond(res, 409, { code: 'SUBMISSION_UNAVAILABLE' });
                rewardStatus = input.decision === 'approved' ? 'approved' : 'available';
                const coupon = input.decision === 'approved' ? newRewardCoupon() : null;
                if (coupon) rewardCoupons.push(coupon);
                return respond(res, 200, { status: input.decision, couponId: coupon?.id ?? null });
            }
            if (action === 'admin/create-code') {
                const id = randomUUID();
                rewardCodes.push({
                    id, description: input.description, rewardType: 'restore_high_ground', active: true,
                    maxRedemptions: input.maxRedemptions, maxPerOwner: input.maxPerOwner,
                    expiresAt: input.expiresAt, uses: 0,
                });
                return respond(res, 200, { id, code: 'IB-MOCK-' + ++rewardIssued });
            }
            if (action === 'admin/issue') {
                const coupon = newRewardCoupon(); rewardCoupons.push(coupon);
                return respond(res, 200, { couponId: coupon.id });
            }
            if (action === 'admin/disable-code') {
                const code = rewardCodes.find((row) => row.id === input.codeId);
                if (!code) return respond(res, 404, { code: 'CODE_NOT_FOUND' });
                code.active = false;
                return respond(res, 200, { disabled: true });
            }
            return respond(res, 404, { code: 'NOT_FOUND' });
        }
        if (action === 'submit') {
            if (input.taskId !== rewardTaskId) return respond(res, 404, { code: 'TASK_NOT_FOUND' });
            if (rewardStatus !== 'available') return respond(res, 409, { code: 'TASK_PENDING' });
            rewardStatus = 'pending'; rewardProof = input.proof;
            return respond(res, 200, { submissionId: rewardCompletionId, status: 'pending' });
        }
        if (action === 'code') {
            if (input.code !== 'IB-E2E-TEST') return respond(res, 400, { code: 'INVALID_CODE' });
            if (typeof input.requestKey !== 'string') return respond(res, 400, { code: 'INVALID_ARGUMENTS' });
            const previousCoupon = rewardCodeAttempts.get(input.requestKey);
            if (previousCoupon) return respond(res, 200, { couponId: previousCoupon });
            const coupon = newRewardCoupon();
            rewardCoupons.push(coupon);
            rewardCodeAttempts.set(input.requestKey, coupon.id);
            return respond(res, 200, { couponId: coupon.id });
        }
        if (action === 'claim') {
            const i = rewardCoupons.findIndex((coupon) => coupon.id === input.couponId);
            if (i < 0) return respond(res, 409, { code: 'COUPON_UNAVAILABLE' });
            if (ownerTier !== 'ainakin-slopwalker') return respond(res, 409, { code: 'ALREADY_HIGH_GROUND' });
            rewardCoupons.splice(i, 1);
            ownerTier = 'the-high-ground'; ownerRestrictionExpiresAt = null;
            return respond(res, 200, { restored: true });
        }
        return respond(res, 404, { code: 'NOT_FOUND' });
    }
    if (req.url?.startsWith('/api/web/owner/keys/')) {
        const action = req.url.slice('/api/web/owner/keys/'.length);
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (action !== 'ack' && (!steppedUp || !stepupScopes.includes('api-key:manage')))
            return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (action === 'ack') {
            const receipt = receipts.get(input.idempotencyKey);
            if (!receipt || receipt.credentialId !== input.credentialId)
                return respond(res, 404, { code: 'NOT_FOUND' });
            receipt.apiKey = null;
            return respond(res, 200, { acknowledged: true });
        }
        if (input.ironbroId !== ironbroId) return respond(res, 404, { code: 'NOT_FOUND' });
        if (action === 'rename') {
            const credential = keys.find((k) => k.id === input.credentialId && k.ironbroId === input.ironbroId);
            if (!credential || credential.revokedAt) return respond(res, 404, { code: 'NOT_FOUND' });
            credential.label = input.label;
            return respond(res, 200, { renamed: true });
        }
        if (!['generate', 'rotate', 'revoke'].includes(action)) return respond(res, 404, { code: 'NOT_FOUND' });
        counts.keyRequests.push({ action, idempotencyKey: input.idempotencyKey, credentialId: input.credentialId });
        const old = receipts.get(input.idempotencyKey);
        if (old) {
            if (old.action !== action || (!old.apiKey && action !== 'revoke'))
                return respond(res, 409, { code: 'KEY_OPERATION_CONFLICT' });
            return respond(
                res,
                200,
                action === 'revoke' ? { revoked: true } : { credentialId: old.credentialId, apiKey: old.apiKey },
            );
        }
        const previous = keys.find((k) => k.id === input.credentialId && k.ironbroId === input.ironbroId);
        if (action !== 'generate' && !previous) return respond(res, 404, { code: 'NOT_FOUND' });
        if (action !== 'generate' && previous.revokedAt) return respond(res, 409, { code: 'KEY_ALREADY_REVOKED' });
        if (action !== 'generate' && !previous.revokedAt) {
            previous.revokedAt = new Date().toISOString();
            counts.revoked++;
        }
        if (action === 'revoke') {
            receipts.set(input.idempotencyKey, { action, credentialId: input.credentialId });
            return respond(res, 200, { revoked: true });
        }
        const keyId = randomBytes(16).toString('hex');
        const credentialId =
            keyId.slice(0, 8) +
            '-' +
            keyId.slice(8, 12) +
            '-4' +
            keyId.slice(13, 16) +
            '-8' +
            keyId.slice(17, 20) +
            '-' +
            keyId.slice(20, 32);
        const apiKey = 'ibak_' + randomBytes(32).toString('base64url');
        keys.push({
            id: credentialId,
            ironbroId: input.ironbroId,
            keyPrefix: apiKey.slice(0, 13),
            label: action === 'rotate' ? previous.label : input.label,
            scopes: ['ironbro:mcp'],
            createdAt: new Date().toISOString(),
            expiresAt: null,
            revokedAt: null,
        });
        counts.keyCreates++;
        receipts.set(input.idempotencyKey, { action, credentialId, apiKey });
        return respond(res, 200, { credentialId, apiKey });
    }

    if (req.url === '/api/web/registration/create') {
        if (!signedClient(req)) return respond(res, 403, { code: 'TRUSTED_CLIENT_REQUIRED' });
        if (input.email === 'registration-down@example.com')
            return respond(res, 503, { code: 'DATABASE_CONNECTION_FAILURE' });
        registration = newRegistration();
        registration.alias = input.alias;
        registration.displayName = input.displayName;
        registration.email = input.email;
        return respond(res, 200, {
            registrationId: registration.registrationId,
            accessToken: registration.accessToken,
            activationUrl:
                'http://127.0.0.1:3101/register/' + registration.registrationId + '/' + registration.accessToken,
            expiresAt: registration.expiresAt,
        });
    }
    if (req.url === '/api/web/ironbro/alias/check') {
        return respond(res, 200, { available: input.alias !== 'taken-name' });
    }
    if (req.url?.startsWith('/api/web/registration/')) {
        if (!verifiedAccess(input)) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
        const action = req.url.replace('/api/web/registration/', '');
        const advanced = registration.phase === 'x' || registration.phase === 'activation';
        if (action === 'recovery/status') {
            if (
                !registration.completed ||
                input.proof !== proof ||
                !registration.recoveryExpiresAt ||
                Date.parse(registration.recoveryExpiresAt) <= Date.now()
            )
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            return respond(res, 200, {
                step: 'activation',
                alias: registration.alias,
                displayName: registration.displayName,
                expiresAt: registration.recoveryExpiresAt,
                verifiedEmail: registration.email,
                recovery: true,
            });
        }
        if (action === 'status') {
            if (registration.completed) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            return respond(res, 200, {
                step: registration.phase,
                alias: registration.alias,
                displayName: registration.displayName,
                expiresAt: registration.expiresAt,
                ...(input.proof === proof && advanced ? { verifiedEmail: registration.email } : {}),
            });
        }
        if (action === 'email/send') {
            if (!signedClient(req)) return respond(res, 403, { code: 'TRUSTED_CLIENT_REQUIRED' });
            if (input.email.toLowerCase() !== registration.email)
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            if (registration.phase === 'email') registration.phase = 'email_code';
            return respond(res, 200, { sent: true });
        }
        if (action === 'email/verify') {
            if (input.code !== '12345678') return respond(res, 401, { code: 'EMAIL_VERIFICATION_FAILED' });
            registration.phase = registration.phase === 'activation' ? 'activation' : 'x';
            return respond(res, 200, { verified: true, proof });
        }
        if (action === 'x/post') {
            if (input.proof !== proof) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            if (registration.existingOwner) return respond(res, 409, { code: 'ACCOUNT_ALREADY_EXISTS' });
            return respond(res, 200, {
                postText:
                    'My AI coding agents now use Iron Bro.\\nLess AI slop. Better code.\\nClaim code: IB-0123456789ABCDEF',
            });
        }
        if (action === 'x/verify') {
            if (input.proof !== proof) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            registration.xVerifyRequests++;
            if (!/^[0-9]{10,20}$/.test(input.postId)) return respond(res, 400, { code: 'INVALID_X_POST_ID' });
            registration.phase = 'activation';
            return respond(res, 200, { verified: true });
        }
        if (action === 'activate') {
            registration.activationRequests++;
            if (input.proof !== proof || registration.phase !== 'activation')
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            registration.completed = true;
            registration.recoveryExpiresAt ??= new Date(Date.now() + 15 * 60_000).toISOString();
            return respond(res, 200, {
                activated: true,
                ironbroId: '78bbcb6e-15eb-4b0e-aaf1-477ad837e929',
                apiKey: key,
                passwordAdded: typeof input.password === 'string',
                session: { scope: 'human', token, expiresAt: new Date(Date.now() + 60 * 60_000).toISOString() },
            });
        }
        if (action === 'ack') {
            if (input.proof !== proof || !registration.completed)
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            registration.ack = true;
            return respond(res, 200, { acknowledged: true });
        }
        return respond(res, 404, { code: 'NOT_FOUND' });
    }

    if (req.url === '/api/web/owner/login/password') {
        if (input.email !== 'verified@example.com' || input.password !== 'sample-password') {
            return respond(res, 401, { code: 'INVALID_CREDENTIALS' });
        }
        passwordEnabled = true;
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
        });
    }
    if (req.url === '/api/web/agent/login') {
        if (input.key !== key) return respond(res, 401, { code: 'INVALID_CREDENTIALS' });
        return respond(res, 200, {
            scope: 'agent',
            token: 'ibagent_' + 'b'.repeat(43),
            expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
            ironbroId,
        });
    }

    if (req.url === '/api/web/owner/login/email/start') {
        counts.start++;
        if (input.email === 'slow@example.com') {
            await new Promise((resolve) => setTimeout(resolve, 450));
        }
        if (input.email === 'rate@example.com') return respond(res, 429, { code: 'RATE_LIMITED' });
        if (input.email === 'outage@example.com') return respond(res, 503, { code: 'AUTH_UNAVAILABLE' });
        return respond(res, 200, {
            accepted: true,
            challengeId,
            expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/login/email/complete') {
        counts.complete++;
        if (input.challengeId !== challengeId || input.code !== '12345678') {
            return respond(res, input.code === '99999999' ? 410 : 422, { code: 'INVALID_CODE' });
        }
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/logout' || req.url === '/api/web/agent/logout') {
        if (req.url === '/api/web/owner/logout') loggedOut = true;
        return respond(res, 200, { loggedOut: true });
    }
    return respond(res, 404, { code: 'NOT_FOUND' });
});

server.listen(port, '127.0.0.1');
