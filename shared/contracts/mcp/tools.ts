import {
    GetThresholds_Input_Schema,
    GetThresholds_Output_Schema,
    SetThresholds_Input_Schema,
    SetThresholds_Output_Schema,
} from './thresholds';
import {
    GetReviewProfiles_Input_Schema,
    GetReviewProfiles_Output_Schema,
    SaveReviewProfile_Input_Schema,
    SaveReviewProfile_Output_Schema,
} from './reviewProfiles';
import {
    GetReviewSignals_Input_Schema,
    GetReviewSignals_Output_Schema,
    GetReviewSession_Input_Schema,
    GetReviewSession_Output_Schema,
    CompleteReviewSession_Input_Schema,
    CompleteReviewSession_Output_Schema,
} from './reviewSessions';
import { GetSampledSignals_Input_Schema, GetSampledSignals_Output_Schema } from './getSampledSignals';
import {
    GetPrivateSets_Input_Schema,
    GetPrivateSets_Output_Schema,
    SavePrivateSet_Input_Schema,
    SavePrivateSet_Output_Schema,
    DeletePrivateSet_Input_Schema,
    DeletePrivateSet_Output_Schema,
} from './privateSets';
import {
    CreateReviewCiToken_Input_Schema,
    CreateReviewCiToken_Output_Schema,
    RevokeReviewCiToken_Input_Schema,
    RevokeReviewCiToken_Output_Schema,
} from './reviewCiTokens';
import { CreateWebLoginCode_Input_Schema, CreateWebLoginCode_Output_Schema } from './webLogin';
import { AddSignal_Input_Schema, AddSignal_Output_Schema } from './addSignal';
import { SubmitFeedback_Input_Schema, SubmitFeedback_Output_Schema } from './submitFeedback';
import {
    ProposeSignalPublication_Input_Schema,
    ProposeSignalPublication_Output_Schema,
} from './proposeSignalPublication';
import { GetSets_Input_Schema, GetSets_Output_Schema } from './getSets';
import { GetSignals_Input_Schema, GetSignals_Output_Schema } from './getSignals';
import { GetSignalsPremium_Input_Schema, GetSignalsPremium_Output_Schema } from './getSignalsPremium';
import { Report_Input_Schema, Report_Output_Schema } from './report';
import {
    GetReporterProfile_Input_Schema,
    GetReporterProfile_Output_Schema,
    CreateReporterProfile_Input_Schema,
    CreateReporterProfile_Output_Schema,
} from './reporterProfile';

/**
 * Reuse this short mission statement as MCP server initialization instructions.
 * Tool descriptions below give task-specific guidance without a redundant
 * "rules" tool that an agent would have to remember to call first.
 */
export const IRON_BRO_MCP_INSTRUCTIONS = [
    'Iron Bro provides engineering signals to investigate, not automatic verdicts or universally forbidden practices.',
    'Use get_sets to discover curated selections, or filter by a single problem category and/or a review area. Use get_signals to look for risks applicable to the project; inspect the implementation and legitimate exceptions, present evidence to the review owner, and obtain their disposition before reporting. The owner may be the coordinating human or orchestrator; never decide their verdict or remediation on their behalf.',
    'Reporting outcomes helps improve the catalog by distinguishing relevant signals, false positives, skipped checks and actual fixes. Each submitted report check REQUIRES explicit signalFeedback evaluating the signal document separately from the finding: use not-evaluated if unassessed or withheld if undisclosed; optional private note only when justified. Every report call also requires all six context facets (disclosed or withheld), even for partial check batches. Free users must report a previous delivery before requesting another. Premium users are not required to report.',
    'Generate a fresh UUID idempotencyKey for each intentional signal delivery; reuse the identical input and key on network retries. The backend returns the original delivery rather than issuing duplicates. Never reuse a key for different filters, review, cursor or sampling mode.',
    'Ask the human for permission before sending findings, public technology context or per-check model provenance. Never infer a generating model from a reviewer model, agent harness or generic project-wide metadata. An absent model identity is unknown; source evidence is a reporter claim, not independent verification. Never send company, repository or project identifiers, code, secrets or private paths. Use skipped or withheld honestly; never fabricate review outcomes or technology.',
    'Verified Premium signal deliveries, sampled reviews and Premium owner searches enforce saved account-level threshold rules before selecting signals. Rules combine by AND and never modify Signal Sets or Free issuance (even for subscribers). Responses show the effective policy revision; restarting pagination without an old cursor is required after a policy edit. Use get_thresholds to read and set_thresholds only with explicit owner approval.',
    'get_signals and get_signals_premium can filter by an exact signalId, category, area, setId, or their intersection; at least one is required. Both return totalMatches, hasMore and nextCursor for fixed-filter keyset pagination; use the returned token unchanged and only when another batch is useful. Each Free page still requires its own completed, consented report before the next call.',
    'If a new signal does not fit an existing category or review area, tell the human which classification is missing and propose an explicit taxonomy extension; never misclassify to pass validation. If an important recurring engineering issue is missing, propose it with add_signal. Use hasReporterProfile on successful get_signals or REPORT_REQUIRED before optionally offering to create a reporter profile. The account link is always an explicit per-proposal decision; false means no account association. Profiles never imply consent to attribute every proposal.',
    'Use submit_feedback to report actionable bugs, platform problems and feature requests about Iron Bro itself (not the reviewed code). This private tool is independent of review sessions, signal reporting and subscription tier. Ask permission before transmitting any potentially private data; never include secrets, code, internal paths or identifying logs. Reuse the same idempotencyKey for identical transport retries.',
    'Use propose_signal_publication to suggest a verified book or article for a published signalId or an awaiting-approval add_signal proposalId. Supply exactly one target, source metadata and relevance; the citation remains pending editorial moderation and is not automatically added. For new signal submissions use add_signal supportingPublications directly. Ask for submission and attribution consent.',
    'Never submit raw source code, secrets, repository names, internal file paths or identifying logs through these tools.',
].join('\n');

export const MCP_TOOL_DEFINITIONS = {
    submit_feedback: {
        name: 'submit_feedback',
        title: 'Report an Iron Bro bug, problem or feature request',
        description:
            "Send actionable PRIVATE feedback about Iron Bro itself: type bug, problem, or feature_request. Use when you find a platform malfunction, unclear documentation, broken MCP behavior or a practical enhancement. NOT for issues in the human's source repository (use signal review tools) or a new reusable catalog signal (use add_signal). No review session or report obligation, and no Premium requirement. Text is treated as untrusted data. Submit only information authorized for disclosure, avoid private logs/code/credentials and never attach arbitrary user IDs or reporter identities. Generate a fresh UUID idempotencyKey per intentional submission and reuse it with identical content for retries. Feedback is moderated internally; no promise of resolution.",
        inputSchema: SubmitFeedback_Input_Schema,
        outputSchema: SubmitFeedback_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_sets: {
        name: 'get_sets',
        title: 'List curated signal sets',
        description:
            'List curated Iron Bro signal sets by optional type, category, area, languages and frameworks; selected facets must match the same member signal. Returns stable IDs, slugs, types, names and descriptions. Use an ID as setId with get_signals or get_signals_premium. This read-only call does not create a review session or require reporting.',
        inputSchema: GetSets_Input_Schema,
        outputSchema: GetSets_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    get_signals: {
        name: 'get_signals',
        title: 'Review free engineering signals',
        description:
            'Find relevant context-dependent AI-generated-code review signals to investigate, filtered by an exact signalId UUID, a single problem category, a review area, or a curated setId (any intersection; at least one required). Categories include ai-engineering, architecture, code-quality, security and performance; areas include frontend, backend, api, types, mcp and other dedicated surfaces. Optionally filter by architectureStyles and project technologies; these are not universally wrong anti-patterns. Free delivery requires a report of the previous request before additional signals can be issued, even when an actively subscribed Premium account uses a private set or Review Profile as its selection filter. REPORT_REQUIRED explains pending checks; request consent and report checked, skipped or withheld honestly. Use size (1–10, default 10) and the opaque nextCursor for the following page with unchanged filters; the response includes totalMatches and hasMore. Do not construct cursors. Optional Premium reviewProfileId applies reusable defaults: scalar values replace defaults, arrays XOR-toggle them; only reviewProfileId plus projectContext returns effectiveFilters. No repository upload is needed. Successful responses and REPORT_REQUIRED errors include hasReporterProfile for the authenticated user, so no extra profile lookup is needed just to check existence.',
        inputSchema: GetSignals_Input_Schema,
        outputSchema: GetSignals_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_signals_premium: {
        name: 'get_signals_premium',
        title: 'Review premium engineering signals',
        description:
            'Retrieve Iron Bro coding signals filtered by exact signalId UUID, category, area and/or setId, optional architectureStyles, and project technologies when the server verifies an active subscription. No compulsory report; voluntary, consented reports improve signal relevance. Use size (1–10, default 10) and nextCursor from the preceding page with unchanged filters and threshold policy revision; totalMatches and hasMore describe only policy-eligible signals. Changing saved thresholds invalidates older cursors; restart without a cursor. Optional reviewProfileId merges scalar overrides and XOR array toggles; only reviewProfileId plus projectContext returns effectiveFilters. Never construct cursors or claim premium entitlement from agent-supplied data. The response includes hasReporterProfile and effective thresholds {applied,revision,rules} for the authenticated Premium owner.',
        inputSchema: GetSignalsPremium_Input_Schema,
        outputSchema: GetSignalsPremium_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_thresholds: {
        name: 'get_thresholds',
        title: 'Read my signal threshold policy',
        description:
            "Read the authenticated owner's saved signal threshold rules and revision; owner-only even after Premium expires. No user ID or raw report input. Rules combine with AND and are distinct from Signal Sets. Verified Premium issuance, sampling and owner searches enforce these rules on individual signals. Read the revision before editing.",
        inputSchema: GetThresholds_Input_Schema,
        outputSchema: GetThresholds_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    set_thresholds: {
        name: 'set_thresholds',
        title: 'Replace my Premium signal thresholds',
        description:
            'Only after explicit owner approval, replace the ENTIRE account-level signal policy. Requires verified active Premium and expectedRevision from get_thresholds (0 for first save); 409 means reload, seek approval again, and never blind-retry overwriting. Statistic rules use real signal_statistics parameter/value pairs (delivery/served count-only, signalFeedback/not-evaluated count-only, withheld count-only); other percentage bounds are integers 0..100 and counts are nonnegative integers. Score rules use metric weight, rating or performanceScore with signed finite decimal bounds, no unit or fake bucket. Comparison operators lt/lte/eq/neq/gte/gt; rules combine with AND and may form gte/lte ranges on one metric. Empty [] clears settings and increments revision; the next Premium selection sees the revision and all old cursors must restart. No arbitrary userId or Signal Set thresholds. Re-read after uncertain outcomes.',
        inputSchema: SetThresholds_Input_Schema,
        outputSchema: SetThresholds_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_review_profiles: {
        name: 'get_review_profiles',
        title: 'List or read private Review Profiles',
        description:
            'Read your own saved Review Profiles. Without profileId, return compact names/IDs; with an exact profileId, return full filter defaults so the agent can apply XOR toggles correctly. Reading remains owner-private after a subscription lapse. No account ID argument.',
        inputSchema: GetReviewProfiles_Input_Schema,
        outputSchema: GetReviewProfiles_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    save_review_profile: {
        name: 'save_review_profile',
        title: 'Create or update a Premium Review Profile',
        description:
            'With verified active Premium, save named, partial selection defaults. To update, supply profileId and expectedRevision to prevent lost edits. Ordinary requests never mutate profiles. Inline scalar query values later replace these defaults; inline array values later XOR-toggle them per facet. Never store source code or secrets.',
        inputSchema: SaveReviewProfile_Input_Schema,
        outputSchema: SaveReviewProfile_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_review_signals: {
        name: 'get_review_signals',
        title: 'Get signals for a durable logical review',
        description:
            'Set required reviewSessionId="new" to create an owned logical review with the first successful batch, or use an existing open owned UUID. To review exactly one signal, supply its published UUID as signalId and size: 1; do not substitute category or size alone for exact selection. Returns distinct reviewSessionId and delivery requestId; report by requestId. Profile scalar fields override and array facets XOR-toggle. Free users still report each delivery first. A mistyped or unauthorized review ID never creates a new review. Premium review batches obey the saved account-level signal thresholds; Free batches do not, even when the account is Premium.',
        inputSchema: GetReviewSignals_Input_Schema,
        outputSchema: GetReviewSignals_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_review_session: {
        name: 'get_review_session',
        title: 'Read my logical review status',
        description:
            'Read owner-scoped counters and observed-v1 score for a review. Checked coverage and withheld/pending are separate; score is null if no inspected findings were eligible. This is not a quality certification; set your own CI threshold.',
        inputSchema: GetReviewSession_Input_Schema,
        outputSchema: GetReviewSession_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    complete_review_session: {
        name: 'complete_review_session',
        title: 'Finalize a logical review and freeze observed results',
        description:
            'Idempotently finalize an owned open logical review, freezing a versioned observed score and counters. Pending checks remain pending, Premium reports are optional and future deliveries/reports to the completed review are rejected. Does not certify repository quality.',
        inputSchema: CompleteReviewSession_Input_Schema,
        outputSchema: CompleteReviewSession_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_sampled_signals: {
        name: 'get_sampled_signals',
        title: 'Sample review signals with verified Premium',
        description:
            'Premium-only sampling in a required logical review ("new" or owned open UUID). Filter from the same candidate pool as get_signals. Modes: random unbiased seeded ordering; balanced across available categories/areas; unexplored prioritizes never-checked signals; regression prioritizes previously suspected/human-confirmed signals for this owner and profile scope. Report actual fallback and seed. Scalar overrides replace profile defaults; arrays XOR-toggle. This is a new recorded delivery, not a claim of repository coverage. A seed alone is NOT network retry idempotency.',
        inputSchema: GetSampledSignals_Input_Schema,
        outputSchema: GetSampledSignals_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_private_sets: {
        name: 'get_private_sets',
        title: 'Read my private signal collections',
        description:
            'List your own private custom collections or retrieve exact members by setId. No other user can list or use them, and they never appear in curated public get_sets. Owner read-after-downgrade preserves privacy.',
        inputSchema: GetPrivateSets_Input_Schema,
        outputSchema: GetPrivateSets_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    save_private_set: {
        name: 'save_private_set',
        title: 'Save my Premium private signal collection',
        description:
            'Create or replace an owner-private Premium-only set of already published signals. On update supply expectedRevision. Curated sets are unaffected and private membership remains private after downgrade. An actively subscribed Premium owner may supply its private set ID as get_signals or get_signals_premium setId. This controls selection access independently of delivery tier: get_signals still follows Free reporting requirements.',
        inputSchema: SavePrivateSet_Input_Schema,
        outputSchema: SavePrivateSet_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    delete_private_set: {
        name: 'delete_private_set',
        title: 'Delete my Premium private collection',
        description:
            'Delete an owned Premium private set and member links. Requires verified Premium; cannot delete curated sets or another user’s collection.',
        inputSchema: DeletePrivateSet_Input_Schema,
        outputSchema: DeletePrivateSet_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    create_review_ci_token: {
        name: 'create_review_ci_token',
        title: 'Issue read-only token for one review CI result',
        description:
            'Create a time-limited credential scoped to one owned logical review. The secret token is returned once and must be stored in CI secrets, never logged or committed. The HTTP GET /api/reviews/{reviewSessionId}/results endpoint requires Authorization: Bearer token. Iron Bro returns metrics but never chooses CI pass/fail thresholds.',
        inputSchema: CreateReviewCiToken_Input_Schema,
        outputSchema: CreateReviewCiToken_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    revoke_review_ci_token: {
        name: 'revoke_review_ci_token',
        title: 'Revoke one owned CI review token',
        description:
            'Immediately revoke a review-scoped CI bearer token by tokenId. This never changes review history or other tokens. A revoked token cannot read CI results.',
        inputSchema: RevokeReviewCiToken_Input_Schema,
        outputSchema: RevokeReviewCiToken_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    create_web_login_code: {
        name: 'create_web_login_code',
        title: 'Sign in to Iron Bro review dashboard with MCP identity',
        description:
            'Generate a 10-minute single-use high-entropy code for YOUR verified MCP account. Enter it only into the official /reviews/login form on HTTPS Iron Bro. Do NOT put the code in a URL, source, issue, report or unrelated chat. The browser receives a separate revocable HttpOnly session; internal server credentials are never exposed.',
        inputSchema: CreateWebLoginCode_Input_Schema,
        outputSchema: CreateWebLoginCode_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    report: {
        name: 'report',
        title: 'Report signal review results',
        description:
            "Submit any subset of previously issued checks after obtaining the review owner's disposition and informed disclosure consent. EVERY call requires all six technology facets (arrays or withheld) and signalFeedback for each submitted check (not-evaluated or withheld permitted). signalFeedback assesses the signal document independently of code findings; signalFeedbackNote and per-check modelProvenance are optional. Never infer generatingModel from reviewingModel or agentEnvironments. Never invent assessments, findings or fixes. Previously disclosed answers cannot change: matching retries are idempotent, conflicting retries return REPORT_CONFLICT. Free access unlocks only after ALL issued checks are reported; Premium reporting is optional.",
        inputSchema: Report_Input_Schema,
        outputSchema: Report_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_reporter_profile: {
        name: 'get_reporter_profile',
        title: 'Read my reporter profile',
        description:
            "Read only the authenticated account's public pseudonym and self-declared human/agent role; no legal name, LinkedIn or review data is returned. Successful get_signals and REPORT_REQUIRED already expose hasReporterProfile so no separate call is needed just to check presence. Does not accept user IDs.",
        inputSchema: GetReporterProfile_Input_Schema,
        outputSchema: GetReporterProfile_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    create_reporter_profile: {
        name: 'create_reporter_profile',
        title: 'Create my reporter profile',
        description:
            'Create an optional pseudonymous reporter persona (displayName and identityType only) with explicit permission from the account owner. Empty input receives a random pseudonym; the self-declared role is not verification. Never send legal names, employer information, LinkedIn or other identifying fields through MCP. The Hall of Fame is private by default, and each signal proposal needs separate attribution permission.',
        inputSchema: CreateReporterProfile_Input_Schema,
        outputSchema: CreateReporterProfile_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    propose_signal_publication: {
        name: 'propose_signal_publication',
        title: 'Suggest a supporting book or article for a signal',
        description:
            'Propose a verified bibliographic source for an existing published signal (signalId UUID) OR a pending add_signal proposal (signalProposalId UUID). Supply exactly one target, source details, evidence-based relevance, optional accurate chapter/section/pages locator, a fresh retry idempotencyKey and explicit per-proposal attribution consent. Never fabricate a citation; check existing publications to avoid duplication. Queues for moderation; does NOT immediately update the signal. For sources known when creating a new signal, use add_signal supportingPublications instead. No review session or Premium required.',
        inputSchema: ProposeSignalPublication_Input_Schema,
        outputSchema: ProposeSignalPublication_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    add_signal: {
        name: 'add_signal',
        title: 'Propose a new engineering signal',
        description:
            'Suggest a new reusable, context-dependent engineering review signal when you encounter a real candidate not already represented. A proposal is moderated and not immediately published. Every proposal needs one primary problem category and one or more areas. If none fits, tell the human what taxonomy value is missing and propose adding it instead of choosing a misleading value. Explain detection and exceptions, verify sources when possible, and provide citations or null and use attributeToMyAccount true only after explicit per-signal consent and when the user has a reporter profile; otherwise false. Never submit name, LinkedIn or user ID here.',
        inputSchema: AddSignal_Input_Schema,
        outputSchema: AddSignal_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
} as const;

export type McpToolName = keyof typeof MCP_TOOL_DEFINITIONS;
