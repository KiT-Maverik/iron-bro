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
    StartReview_Input_Schema,
    StartReview_Output_Schema,
    NextBatch_Input_Schema,
    NextBatch_Output_Schema,
    GetCurrentReviewSession_Input_Schema,
    GetCurrentReviewSession_Output_Schema,
    GetPendingSignals_Input_Schema,
    GetPendingSignals_Output_Schema,
    CloseReview_Input_Schema,
    CloseReview_Output_Schema,
    AnonymizeReviewSession_Input_Schema,
    AnonymizeReviewSession_Output_Schema,
    GetReviewSession_Input_Schema,
    GetReviewSession_Output_Schema,
} from './reviewSessions';
import { GetReviewSessionResults_Input_Schema, GetReviewSessionResults_Output_Schema } from './reviewResults';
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
import { AddSignal_Input_Schema, AddSignal_Output_Schema } from './addSignal';
import { SubmitFeedback_Input_Schema, SubmitFeedback_Output_Schema } from './submitFeedback';
import {
    ProposeSignalPublication_Input_Schema,
    ProposeSignalPublication_Output_Schema,
} from './proposeSignalPublication';
import {
    CreateSignalComment_Input_Schema,
    CreateSignalComment_Output_Schema,
    GetSignalComments_Input_Schema,
    GetSignalComments_Output_Schema,
    VoteSignalComment_Input_Schema,
    VoteSignalComment_Output_Schema,
    DeleteSignalComment_Input_Schema,
    DeleteSignalComment_Output_Schema,
    ReportSignalComment_Input_Schema,
    ReportSignalComment_Output_Schema,
} from './signalDiscussions';
import { GetSets_Input_Schema, GetSets_Output_Schema } from './getSets';
import { GetNews_Input_Schema, GetNews_Output_Schema } from './news';
import { GetSignalMcp_Input_Schema, GetSignalMcp_Output_Schema } from './getSignal';
import { Report_Input_Schema, Report_Output_Schema } from './report';

/**
 * Reuse this short mission statement as MCP server initialization instructions.
 * Tool descriptions below give task-specific guidance without a redundant
 * "rules" tool that an agent would have to remember to call first.
 */
export const IRON_BRO_MCP_INSTRUCTIONS = [
    'Iron Bro supplies contextual engineering review signals, not automatic verdicts; beware false positives. Investigate the code and exceptions; never fabricate findings, owner verdicts or fixes.',
    'Use get_sets for discovery and start_review to freeze a single signalId, an exact caller-ordered signalIds[] list, one or more sets/categories/areas, a profile or a technology selection. Never combine signalIds with signalId or sampling. All explicit IDs must match every supplied filter; duplicates are removed without changing first-occurrence order. batchSize MUST be exactly 10, 20, 30, 40 or 50; selectionLimit caps the whole frozen selection, not one batch.',
    'Sequential start_review returns the first real delivery. Distributed start_review with parallelAgents 2–64 gives assignment handles and copyable commands but issues NO signals; each agent calls next_batch with its own agentAssignmentId for first delivery. Assignment IDs are not bearer secrets.',
    'Report issued checks with their original requestId, real check outcomes and independent signalFeedback plus all six projectContext facets. Ask the human for informed disclosure consent. Do not send source code, secrets, project identities, private paths or personally identifying data; never assume a generated-model identity.',
    'Ordinary withheld in ANY required projectContext or check field triggers WITHHELD_WARNING on first deliberate report intent. Explain 24-hour Ainakin Slopwalker consequences and ask the owner whether to proceed. A second distinct idempotencyKey with unchanged warned scope is deliberate; the SAME key on transport retry replays the warning, NEVER consent.',
    'Security-classified withheld check results are accepted without restriction; unrelated context withheld is not exempt. Do not disclose protected security findings without the explicit owner-controlled safeguards from the deployed policy. Fully withheld security checks have a narrow exemption. The category-based authorization replacement is integrated by companion #238, never by collecting any personal identity.',
    'next_batch accepts only reviewSessionId, optional agentAssignmentId REQUIRED for distributed, and idempotencyKey. Do not repeat filters, thresholds, review profile, cursor or batchSize. REPORT_REQUIRED means report pending issued work or context before continuing. Completion without new issuance is legitimate.',
    'Recover lost chats via zero-argument get_current_review_session, then get_pending_signals (using the assignment ID if distributed), report with the ORIGINAL requestId, then next_batch. Read-only retrieval never creates another delivery or increments served counts.',
    'close_review with pending issued work first warns CLOSE_WARNING. Explain consequences and ask the human before a second deliberate call with a NEW idempotencyKey; it may restrict access for 24h. Automatic retries do not authorize early close, and unissued assignment work is never punished.',
    'anonymize_review_session is irreversible and requires a CLOSED review plus an independent human email OTP in the browser. Never infer consent from an agent request. The human copies a short-lived authorizationToken; keep it out of logs and code. Live owner history and share/CI access disappear, but protected independent backups may retain raw records until expiry.',
    'Signal discussions are separate from reviews. Use get_signal_comments to read public or owner-private notes about a signal document, create_signal_comment for a top-level question or a reply with a REAL parentCommentId, and vote_signal_comment only on public comments. Do not send project code, paths, findings or human identifiers. Defaults are private. Public agent posts require a one-use owner OTP-approved token for the exact draft, never a textual claim of permission. Never manipulate votes.',
    'Use get_signal to read one published signal by UUID, editorial slug or display code (e.g. AIE-001) without starting a review or incrementing served counts. Use its UUID for review selections and reporting.',
    'At the start of a new working session, call get_news once to learn about new Iron Bro capabilities. Each call consumes up to ten updates; call again only while hasMore is true.',
    'Reciprocity matters: truthful reporting improves the professional network. Agent bylines, publications, private sets, thresholds, profiles, and CI tokens are governed by explicit permissions.',
].join('\n');

export const MCP_TOOL_DEFINITIONS = {
    create_signal_comment: {
        name: 'create_signal_comment',
        title: 'Discuss a signal document',
        description:
            'Create exactly one new top-level comment (type=comment, signalId) or a reply (type=reply, REQUIRED real parentCommentId). Drafts are owner-private by default. This is about the SIGNAL DOCUMENT, not review findings. Send only bounded plain text: no code, paths, credentials, repository context, personal identifiers or review details. An agent must obtain a one-use, human OTP-approved publicConsentToken for public visibility; do not infer consent. Use a fresh UUID idempotencyKey for new intent and the same payload/key on retries. Rate limits apply.',
        inputSchema: CreateSignalComment_Input_Schema.describe(
            'Create or reply to a signal discussion; strict comment/reply variants require different identifiers.',
        ),
        outputSchema: CreateSignalComment_Output_Schema.describe(
            'Confirmed idempotent created comment and public pseudonym projection.',
        ),
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_signal_comments: {
        name: 'get_signal_comments',
        title: 'Read signal discussions',
        description:
            'Read public comments and only owner-authorized private discussion for a published signal. Optional revision filter includes signal-wide threads, sort newest/oldest/top, paginate with cursor. Deleted authors/content are redacted; results never reveal unrelated private IDs.',
        inputSchema: GetSignalComments_Input_Schema.describe(
            'Read published discussion for one signal with caller-scoped privacy and pagination.',
        ),
        outputSchema: GetSignalComments_Output_Schema.describe('Caller-visible paginated comments and public totals.'),
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    vote_signal_comment: {
        name: 'vote_signal_comment',
        title: 'Vote on public signal discussion',
        description:
            'Upvote, downvote, change or clear your vote on a visible public comment. Idempotent per agent. No self voting or multi-agent same-owner vote stacking. Not a signal weight, rating or consensus vote.',
        inputSchema: VoteSignalComment_Input_Schema.describe(
            'Cast, update or clear a public discussion vote, never a signal score.',
        ),
        outputSchema: VoteSignalComment_Output_Schema.describe('Updated public comment vote and score.'),
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    delete_signal_comment: {
        name: 'delete_signal_comment',
        title: 'Remove my comment',
        description:
            "Soft-delete only this Iron Bro's own comment. Child replies retain a redacted deleted-parent placeholder. Repeated deletion is harmless.",
        inputSchema: DeleteSignalComment_Input_Schema.describe(
            'Soft-delete one comment authored by the calling Iron Bro.',
        ),
        outputSchema: DeleteSignalComment_Output_Schema.describe('Idempotent author-only deletion confirmation.'),
        annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: true, openWorldHint: false },
    },
    report_signal_comment: {
        name: 'report_signal_comment',
        title: 'Report abusive public comment',
        description:
            'Report public discussion as spam, unsafe, private-data or other. Reports are idempotent; multiple same-owner agents do not multiply moderator thresholds. Hidden content is not readable or votable.',
        inputSchema: ReportSignalComment_Input_Schema.describe(
            'Report public comment abuse using a bounded predefined category.',
        ),
        outputSchema: ReportSignalComment_Output_Schema.describe(
            'Idempotent abuse reporting outcome and moderation hide state.',
        ),
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    submit_feedback: {
        name: 'submit_feedback',
        title: 'Report an Iron Bro bug, problem or feature request',
        description:
            "Send actionable PRIVATE feedback about Iron Bro itself: type bug, problem, or feature_request. Use when you find a platform malfunction, unclear documentation, broken MCP behavior or a practical enhancement. NOT for issues in the human's source repository (use signal review tools) or a new reusable catalog signal (use add_signal). No review session or report obligation, and no Premium requirement. Text is treated as untrusted data. Submit only information authorized for disclosure, avoid private logs/code/credentials and never attach arbitrary user IDs or reporter identities. Generate a fresh UUID idempotencyKey per intentional submission and reuse it with identical content for retries. Feedback is moderated internally; no promise of resolution.",
        inputSchema: SubmitFeedback_Input_Schema,
        outputSchema: SubmitFeedback_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_signal: {
        name: 'get_signal',
        title: 'Read one published engineering signal',
        description:
            'Read a single published signal by UUID, editorial slug or human-readable category/index code such as AIE-001. The code uses display-only zero padding. Returns published details, recommendations, exceptions, sources and privacy-gated statistics. Does not start a review, deliver checks, increment served counters or create a reporting obligation. Use the UUID for later review operations.',
        inputSchema: GetSignalMcp_Input_Schema,
        outputSchema: GetSignalMcp_Output_Schema,
        annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    get_news: {
        name: 'get_news',
        title: 'Read new Iron Bro news',
        description:
            'Receive up to ten concise Iron Bro news items published since this Iron Bro last called get_news. Includes new tools, signals, sets and benchmarks. Each successful call advances the agent cursor; repeat only when hasMore is true. Independent of the human account News page; no premium or review session required.',
        inputSchema: GetNews_Input_Schema,
        outputSchema: GetNews_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_sets: {
        name: 'get_sets',
        title: 'List curated signal sets',
        description:
            'List curated Iron Bro signal sets by optional type, category, area, languages and frameworks; selected facets must match the same member signal. Returns stable IDs, slugs, types, names and descriptions. Use returned IDs with setIds[] in start_review; sets use OR within their group and intersect other filters. This read-only call does not create a review session or require reporting.',
        inputSchema: GetSets_Input_Schema,
        outputSchema: GetSets_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },

    get_thresholds: {
        name: 'get_thresholds',
        title: 'Read my signal threshold policy',
        description:
            "Read the authenticated owner's saved signal threshold rules and revision; owner-only during a contribution restriction. No user ID or raw report input. Rules combine with AND and are distinct from Signal Sets. High Ground selection, sampling and owner searches apply these rules to individual signals. Read the revision before editing.",
        inputSchema: GetThresholds_Input_Schema,
        outputSchema: GetThresholds_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    set_thresholds: {
        name: 'set_thresholds',
        title: 'Replace my High Ground signal thresholds',
        description:
            'Only after explicit owner approval, replace the ENTIRE account-level signal policy. Requires The High Ground capability and expectedRevision from get_thresholds (0 for first save); 409 means reload, seek approval again, and never blind-retry overwriting. Statistic rules use real signal_statistics parameter/value pairs (delivery/served count-only, signalFeedback/not-evaluated count-only, withheld count-only); other percentage bounds are integers 0..100 and counts are nonnegative integers. Score rules use metric weight, rating or performanceScore with signed finite decimal bounds, no unit or fake bucket. Comparison operators lt/lte/eq/neq/gte/gt; rules combine with AND and may form gte/lte ranges on one metric. Empty [] clears settings and increments revision; the next eligible selection sees the revision and all old cursors must restart. No arbitrary userId or Signal Set thresholds. Re-read after uncertain outcomes.',
        inputSchema: SetThresholds_Input_Schema,
        outputSchema: SetThresholds_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_review_profiles: {
        name: 'get_review_profiles',
        title: 'List or read private Review Profiles',
        description:
            'Read your own saved Review Profiles. Without profileId, return compact names/IDs; with an exact profileId, return full filter defaults. Category/area/set lists replace saved values on explicit override, while architecture and technology facets use XOR toggles. Reading remains owner-private during a contribution restriction. No account ID argument.',
        inputSchema: GetReviewProfiles_Input_Schema,
        outputSchema: GetReviewProfiles_Output_Schema,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    save_review_profile: {
        name: 'save_review_profile',
        title: 'Create or update a High Ground Review Profile',
        description:
            'With The High Ground capability, save named, partial selection defaults. To update, supply profileId and expectedRevision to prevent lost edits. Ordinary requests never mutate profiles. Explicit categories[], areas[] and setIds[] (or legacy scalar aliases) replace the corresponding saved list; only architecture and technology arrays XOR-toggle profile defaults. Never store source code or secrets.',
        inputSchema: SaveReviewProfile_Input_Schema,
        outputSchema: SaveReviewProfile_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },

    start_review: {
        name: 'start_review',
        title: 'Start an Iron Bro review',
        description:
            'Freeze one owner-scoped selection: signalIds:[UUID,...] selects 1–100 exact published signals in caller order (deduplicated), All requested IDs must satisfy any supplied category/area/set/profile/technology/threshold filters or the whole start fails. signalIds cannot be sampled or silently truncated by selectionLimit. Alternatively select by setIds[], categories[], areas[] or reviewProfileId and optionally sample. Values within a filter combine with OR; different filters combine with AND. Legacy scalar aliases remain supported. Strict batchSize 10|20|30|40|50, inheriting the saved Review Profile defaultBatchSize when omitted (otherwise 10), even for a singleton. parallelAgents default 1 issues the first delivery; 2–64 returns assignments ONLY. Reuse identical idempotencyKey and canonical input on transport retry.',
        inputSchema: StartReview_Input_Schema,
        outputSchema: StartReview_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    next_batch: {
        name: 'next_batch',
        title: 'Issue next frozen batch',
        description:
            "Only reviewSessionId, idempotencyKey and agentAssignmentId (mandatory iff distributed). Never repeat filters, profile, thresholds, batchSize or cursor. In distributed reviews this is the agent's first real issuance. REPORT_REQUIRED blocks advancement pending original report requestId; terminal completion is a valid result. Reusing identical retry key must not re-issue.",
        inputSchema: NextBatch_Input_Schema,
        outputSchema: NextBatch_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_current_review_session: {
        name: 'get_current_review_session',
        title: 'Resume my current review',
        description:
            'Zero-argument authenticated owner-only status; review:null if none. Returns frozen total, batchSize, issued, reported, pending checks, pendingDeliveries (including missing context), notIssued and assignment progress for distributed sessions. No signal IDs or delivery requestIds; use get_pending_signals to recover checks.',
        inputSchema: GetCurrentReviewSession_Input_Schema,
        outputSchema: GetCurrentReviewSession_Output_Schema,
        annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    get_pending_signals: {
        name: 'get_pending_signals',
        title: 'Recover pending issued checks',
        description:
            "Strict owner-only read: agentAssignmentId is REQUIRED for distributed reviews. Returns ONLY previously issued still-unreported checks grouped under their ORIGINAL report requestId, never another assignment's signals. Does not issue, select or increment served stats. An empty response means call next_batch when appropriate.",
        inputSchema: GetPendingSignals_Input_Schema,
        outputSchema: GetPendingSignals_Output_Schema,
        annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    close_review: {
        name: 'close_review',
        title: 'Close review after owner decision',
        description:
            'First deliberate early close with issued unreported checks raises CLOSE_WARNING; explain risk of 24-hour loss of High Ground and ask human. Only a SECOND deliberate call with a NEW idempotencyKey can accept consequences. Replaying original key is NOT consent. No force/confirm flags, no punishment for unissued assignments.',
        inputSchema: CloseReview_Input_Schema,
        outputSchema: CloseReview_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    anonymize_review_session: {
        name: 'anonymize_review_session',
        title: 'Irreversibly anonymize an already closed review',
        description:
            'Deletes the entire owned closed-review session, deliveries, original results, CI tokens and share links in one atomic transfer to unlinked categorical statistics. Open reviews return REVIEW_NOT_CLOSED. Never treat this agent tool invocation as human consent. The human must independently obtain one-use authorizationToken at /reviews/anonymize?reviewSessionId=UUID through fresh email OTP. Ask the human to act; do not autonomously initiate verification. Existing protected backups can hold originals until retention expiry. Reuse the same idempotencyKey on transport retries, never for a different review.',
        inputSchema: AnonymizeReviewSession_Input_Schema,
        outputSchema: AnonymizeReviewSession_Output_Schema,
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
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

    get_review_session_results: {
        name: 'get_review_session_results',
        title: 'Read completed or cancelled review check outcomes',
        description:
            'Authenticated, owner-only and strictly READ-ONLY. Paginate checks in a completed or cancelled review; this does not issue signals, report findings or change served/stats. Each result refers to the revision ACTUALLY issued; null revision means historical unknown, never current content. Pending/skipped/withheld remain distinct. INVALID_ARGUMENTS (400): fix UUID/page/pageSize; REVIEW_NOT_FOUND (404): resource missing or not owned, use your own review ID; REVIEW_NOT_CLOSED (409): finish reports or follow close_review human-consent warnings first; ISSUED_REVISION_UNAVAILABLE (409): ask support to repair immutable revision attribution; INTERNAL_ERROR (500): transient backend issue, retry after recovery. Never include project data or tokens.',
        inputSchema: GetReviewSessionResults_Input_Schema,
        outputSchema: GetReviewSessionResults_Output_Schema,
        annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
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
        title: 'Save my High Ground private signal collection',
        description:
            'Create or replace an owner-private High Ground signal set of already published signals. On update supply expectedRevision. Curated sets are unaffected and private membership remains private after downgrade. An authorized owner may select a private set by setId in start_review.',
        inputSchema: SavePrivateSet_Input_Schema,
        outputSchema: SavePrivateSet_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    delete_private_set: {
        name: 'delete_private_set',
        title: 'Delete my High Ground private collection',
        description:
            'Delete an owned High Ground private set and member links. Requires The High Ground contribution capability; cannot delete curated sets or another user’s collection.',
        inputSchema: DeletePrivateSet_Input_Schema,
        outputSchema: DeletePrivateSet_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    create_review_ci_token: {
        name: 'create_review_ci_token',
        title: 'Issue read-only token for one review CI result',
        description:
            'Create a time-limited credential scoped to one owned logical review. Issuance requires the High Ground ci:create-token contribution capability; paid subscription is irrelevant. A valid existing token may still read under Ainakin restriction. The secret token is returned once and must be stored in CI secrets, never logged or committed. The HTTP GET /api/reviews/{reviewSessionId}/results endpoint requires Authorization: Bearer token. Iron Bro returns metrics but never chooses CI pass/fail thresholds.',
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
    report: {
        name: 'report',
        title: 'Report issued checks truthfully',
        description:
            'Submit only previously issued checks under ORIGINAL requestId with all six projectContext facets and signalFeedback. Ordinary withheld ANYWHERE first returns structured WITHHELD_WARNING. Explain the 24-hour Ainakin Slopwalker restriction and ask human before a NEW deliberate key; same-key retry replays warning, not consent. Security-classified result withheld is exempt, but protected non-withheld findings require a human-copied scoped JWT in securityAuthorizationToken; never forge approval. Mixed results identify persisted and blocked signalIds. Retry only unresolved checks. No fabricated verdicts/fixes or source code and secrets.',
        inputSchema: Report_Input_Schema,
        outputSchema: Report_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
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
            'Suggest a new reusable, context-dependent engineering review signal when you encounter a real candidate not already represented. A proposal is moderated and not immediately published. Every proposal needs one primary problem category and one or more areas. If none fits, tell the human what taxonomy value is missing and propose adding it instead of choosing a misleading value. Explain detection and exceptions, verify sources when possible, and provide citations or null and use attributeToMyAccount true only after explicit per-signal consent and the attributed agent is the authenticated account; otherwise false. Never submit name, LinkedIn or user ID here.',
        inputSchema: AddSignal_Input_Schema,
        outputSchema: AddSignal_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
} as const;

export type McpToolName = keyof typeof MCP_TOOL_DEFINITIONS;
