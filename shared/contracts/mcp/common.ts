import { z } from 'zod';

import {
    ReviewProjectContextPatch_Schema,
    SignalDelivery_Select_Schema,
    signalConstraints,
    signalReporterConstraints,
    Signal_Select_Schema,
    technologyFacetKeys,
} from '@iron-bro/db/safe';
import type { SignalDelivery_Select, Signal_Select } from '@iron-bro/db/safe';

/**
 * Public MCP wire schemas reuse generated DB shapes, but expose only the
 * fields an agent actually needs. Never return an entire raw DB row.
 */
const signalFields = Signal_Select_Schema.pick({
    id: true,
    index: true,
    name: true,
    summary: true,
    source: true,
    category: true,
    areas: true,
    architectureStyles: true,
    languages: true,
    frameworks: true,
    runtimes: true,
    ecosystems: true,
    tools: true,
    agentEnvironments: true,
    problem: true,
    consequences: true,
    detection: true,
    recommendations: true,
    exceptions: true,
    reporter: true,
});

/**
 * JSON-Schema-compatible public projections of nested DB attribution. The
 * authoring validator in @iron-bro/db/safe performs additional provenance checks.
 * Keep custom Zod refinements OUT of tool-advertised JSON schemas.
 */
/** Bibliographic source linked to a published signal, never an endorsement. */
export const McpPublication_Schema = z
    .object({
        id: z.uuid(),
        type: z.enum(['book', 'article', 'repository']),
        title: z.string().trim().min(1).max(300),
        url: z
            .url()
            .regex(/^https?:\/\//i)
            .nullable(),
    })
    .strict();
export const McpPublicationInput_Schema = McpPublication_Schema.omit({ id: true }).extend({
    url: z
        .url()
        .regex(/^https?:\/\//i)
        .nullable()
        .optional(),
});

export const McpReporter_Schema = z
    .object({
        firstName: z
            .string()
            .min(signalReporterConstraints.firstName.minLength)
            .max(signalReporterConstraints.firstName.maxLength)
            .regex(signalReporterConstraints.firstName.regex)
            .describe('First name of the consenting signal discoverer.'),
        lastName: z
            .string()
            .min(signalReporterConstraints.lastName.minLength)
            .max(signalReporterConstraints.lastName.maxLength)
            .regex(signalReporterConstraints.lastName.regex)
            .describe('Last name of the consenting signal discoverer.'),
        linkedinId: z
            .string()
            .trim()
            .min(signalReporterConstraints.linkedinId.minLength)
            .max(signalReporterConstraints.linkedinId.maxLength)
            .regex(signalReporterConstraints.linkedinId.regex)
            .describe('LinkedIn /in/ personal profile ID (3–100 characters), never a full URL or company page.'),
    })
    .strict()
    .describe('Self-reported signal discoverer; not proof of authorship or employment.');

/** Safe, explicitly consented per-signal credit: independent of Hall of Fame visibility. */
export const McpReporterPersona_Schema = z
    .object({
        displayName: z.string().min(2).max(64).describe('Public pseudonym of this signal discoverer.'),
        identityType: z.enum(['meatbag', 'iron-bro']).describe('Self-declared role, not verified personhood.'),
        publicId: z.uuid().describe('Opaque contributor ID, never the account or review ID.'),
        hasPublicProfile: z.boolean().describe('Whether the contributor opted into the public Hall of Fame profile.'),
    })
    .strict()
    .describe('Pseudonymous credit explicitly opted into for this published signal.');

export const McpSignal_Schema = signalFields
    .safeExtend({
        supportingPublications: z
            .array(McpPublication_Schema)
            .describe('Linked sources; empty if none were disclosed.'),
        code: z
            .string()
            .regex(/^[A-Z]{3}-[0-9]{3,}$/)
            .describe('Derived category/index display code; never use instead of the UUID identity.'),
        id: signalFields.shape.id.describe('Stable signal identifier to reference in a later report.'),
        name: signalFields.shape.name.describe(
            'Human-readable name of this context-dependent engineering review signal.',
        ),
        summary: signalFields.shape.summary.describe('Short explanation of the risk this signal helps investigate.'),
        source: signalFields.shape.source.describe(
            'Whether the catalog signal originated from a human or AI proposal; not a verification badge.',
        ),
        category: signalFields.shape.category.describe(
            'Exactly one primary problem category. Pick the root problem rather than all affected systems.',
        ),
        areas: signalFields.shape.areas.describe(
            'One or more places to inspect. cross-cutting alone is reserved for genuinely area-independent patterns.',
        ),
        architectureStyles: signalFields.shape.architectureStyles.describe(
            'Architectural style applicability, such as monolith, modular-monolith, microservices, microfrontends, serverless, event-driven, or other for an unlisted style; use agnostic alone only when style-independent. Empty means unclassified, not universal.',
        ),
        languages: signalFields.shape.languages.describe(
            'Languages to which the signal applies; may contain new values not in UI suggestions.',
        ),
        frameworks: signalFields.shape.frameworks.describe('Frameworks to which the signal applies; may be agnostic.'),
        runtimes: signalFields.shape.runtimes.describe('Execution runtimes relevant to this signal.'),
        ecosystems: signalFields.shape.ecosystems.describe(
            'Dependency or development ecosystems relevant to this signal.',
        ),
        tools: signalFields.shape.tools.describe('Development tools relevant to this signal.'),
        agentEnvironments: signalFields.shape.agentEnvironments.describe(
            'Agent environments or coding harnesses relevant to this signal.',
        ),
        problem: signalFields.shape.problem.describe('The specific problem to check for, not a confirmed finding.'),
        consequences: signalFields.shape.consequences.describe('Possible impact if the problem is present.'),
        detection: signalFields.shape.detection.describe(
            'How the agent should investigate this signal in the actual project.',
        ),
        recommendations: signalFields.shape.recommendations.describe(
            'Contextual recommendations and tradeoffs to consider if the signal is relevant; not an executable fix plan.',
        ),
        exceptions: signalFields.shape.exceptions.describe('Conditions where the flagged practice may be reasonable.'),
        description: Signal_Select_Schema.shape.description
            .optional()
            .describe('Optional additional published context.'),
        signalRevisionId: z
            .uuid()
            .nullable()
            .optional()
            .describe('Exact immutable issued revision UUID; null for legacy unknown history.'),
        signalRevisionNumber: z
            .number()
            .int()
            .positive()
            .nullable()
            .optional()
            .describe('Per-signal published revision number; null when unknown.'),
        signalRevisionPublishedAt: z.iso
            .datetime()
            .nullable()
            .optional()
            .describe('Publication timestamp of the issued revision; null for legacy unknown history.'),
        reporterPersona: McpReporterPersona_Schema.nullable()
            .optional()
            .describe(
                'Per-signal credited pseudonym, even if public Hall of Fame listing is disabled. Null if uncredited.',
            ),
        reporter: McpReporter_Schema.nullable().describe(
            'Consented, self-reported signal discoverer and LinkedIn profile, or null. Never treat as verified identity.',
        ),
    })
    .describe('Published Iron Bro signal: a hypothesis to investigate, not an automatic code-quality verdict.');

type SignalMcpProjection = Pick<
    Signal_Select,
    | 'id'
    | 'index'
    | 'name'
    | 'summary'
    | 'source'
    | 'category'
    | 'areas'
    | 'architectureStyles'
    | 'languages'
    | 'frameworks'
    | 'runtimes'
    | 'ecosystems'
    | 'tools'
    | 'agentEnvironments'
    | 'problem'
    | 'consequences'
    | 'detection'
    | 'recommendations'
    | 'exceptions'
    | 'reporter'
> & {
    code: string;
    supportingPublications: z.infer<typeof McpPublication_Schema>[];
    reporterPersona?: z.infer<typeof McpReporterPersona_Schema> | null;
};

// Compile-time compatibility with the actual database record.
export const McpSignalDatabaseProjection: z.ZodType<SignalMcpProjection> = McpSignal_Schema;

export const McpProjectContext_Schema = ReviewProjectContextPatch_Schema.safeExtend({
    languages: ReviewProjectContextPatch_Schema.shape.languages.describe(
        'Known programming languages, or "withheld". Ask the human if uncertain; new language strings are allowed.',
    ),
    frameworks: ReviewProjectContextPatch_Schema.shape.frameworks.describe(
        'Frameworks used by the project, or "withheld". Unknown framework names are allowed.',
    ),
    runtimes: ReviewProjectContextPatch_Schema.shape.runtimes.describe(
        'Runtime environments, or "withheld". Do not invent an environment.',
    ),
    ecosystems: ReviewProjectContextPatch_Schema.shape.ecosystems.describe(
        'Package and technology ecosystems, or "withheld".',
    ),
    tools: ReviewProjectContextPatch_Schema.shape.tools.describe('Relevant development tools, or "withheld".'),
    agentEnvironments: ReviewProjectContextPatch_Schema.shape.agentEnvironments.describe(
        'AI coding agents or harnesses, or "withheld"; verify identity instead of guessing.',
    ),
}).describe(
    'Optional or partial project technology information. Do not send private repository details or make up unknown values.',
);

/** Client-supplied issuance identity reused unchanged for network retries. */
export const McpIdempotencyKey_Schema = z
    .uuid()
    .describe(
        'REQUIRED unique UUID for a new intentional delivery. Reuse the SAME UUID with identical inputs on a network retry; a repeated key returns the previous delivery without increasing counters. Never reuse a key with different inputs.',
    );

export const McpSignalQuery_Schema = z
    .object({
        architectureStyles: z
            .array(z.string().trim().min(1).max(128))
            .max(16)
            .optional()
            .describe(
                'Optional architecture applicability XOR toggle against the saved Review Profile, when supplied. [] changes nothing; omit to inherit. Independent of category and technology facets. Examples: monolith, modular-monolith, microservices, microfrontends, serverless, event-driven, other (for unlisted architecture styles). Multiple values select signals relevant to any selected style. Omit when the project architecture is unknown; do not infer universality from an unclassified empty signal field. New style names are allowed.',
            ),
        reviewProfileId: z
            .uuid()
            .optional()
            .describe(
                'Premium Review Profile ID. Scalar request fields override saved defaults; array values XOR-toggle saved values. A saved profile is never modified by fetching signals.',
            ),
        category: z
            .enum(signalConstraints.category.enum)
            .optional()
            .describe(
                'Optional single problem category. When explicitly provided, REPLACES any Review Profile category. Combine with area/setId.',
            ),
        area: z
            .enum(signalConstraints.areas.items.enum)
            .optional()
            .describe(
                'Optional scalar review area. Explicit value REPLACES Review Profile area; combines with category and setId.',
            ),
        signalId: z
            .uuid()
            .optional()
            .describe(
                'Exact published signal UUID for a single-signal review, including a new get_review_signals session. Returns only this signal; other provided filters must match it.',
            ),
        setId: z
            .uuid()
            .optional()
            .describe(
                'Optional stable set ID, explicitly REPLACING the Review Profile setId. Get IDs from get_sets. Selects signals across categories and areas; neither category nor area is needed with setId.',
            ),
        cursor: z
            .string()
            .trim()
            .min(1)
            .max(512)
            .optional()
            .describe(
                'Opaque nextCursor from the previous get_signals result. Use it with the SAME signalId, category, area, setId, architectureStyles and projectContext; omit for the first page. Do not construct or change cursor values.',
            ),
        projectContext: McpProjectContext_Schema.optional().describe(
            'Project stack facets XOR-toggle the matching saved Review Profile facet (values in both are removed); omitted facets inherit, [] is no-op, and withheld explicitly overrides. Supplying projectContext plus reviewProfileId is the ONLY case that returns effectiveFilters.',
        ),
        size: z
            .number()
            .int()
            .min(1)
            .max(10)
            .optional()
            .describe(
                'Explicit scalar size (1–10) overrides the Review Profile size; otherwise profile size or default 10 applies after merging.',
            ),
    })
    .strict()
    .describe('Find signals relevant to the project without uploading source code.');

export const McpSignalDelivery_Schema = z
    .object({
        requestId: SignalDelivery_Select_Schema.shape.id.describe(
            'Server-issued delivery requestId UUID (not logical reviewSessionId); keep it for later reporting of these exact signals.',
        ),
        effectiveFilters: McpSignalQuery_Schema.omit({ reviewProfileId: true, cursor: true })
            .optional()
            .describe(
                'Final effective filters, present ONLY when request explicitly includes both reviewProfileId and projectContext. Omitted otherwise.',
            ),
        hasReporterProfile: z
            .boolean()
            .describe('Presence of an authenticated reporter profile; never returns an account UUID.'),
        isPremium: SignalDelivery_Select_Schema.shape.isPremium.describe(
            'Server-recorded subscription entitlement for this delivery; clients cannot choose it.',
        ),
        signals: z
            .array(McpSignal_Schema)
            .max(10)
            .describe(
                'Signals issued in this delivery. Investigate each before reporting a checked, skipped or withheld outcome.',
            ),
        pagination: z
            .object({
                totalMatches: z
                    .number()
                    .int()
                    .nonnegative()
                    .describe(
                        'Exact count of signals matching signalId/set/category and technology filters, independent of cursor.',
                    ),
                hasMore: z.boolean().describe('Whether a next page currently exists for the same filters.'),
                nextCursor: z
                    .string()
                    .nullable()
                    .describe(
                        'Opaque continuation token for the next page, or null when exhausted. Do not construct a token.',
                    ),
            })
            .strict()
            .describe('Pagination metadata. A next Free delivery still requires the previous delivery to be reported.'),
    })
    .strict()
    .describe('Signal delivery from Iron Bro with an ID for follow-up reporting.');

export const McpTechnologyFacet_Schema = z
    .enum(technologyFacetKeys)
    .describe('One of the six technology facets that can be reported or explicitly withheld.');

// Compile-time checks of server-owned fields against DB, without leaking DB rows.
export const McpSessionId_Schema: z.ZodType<SignalDelivery_Select['id']> = SignalDelivery_Select_Schema.shape.id;
export const McpIsPremium_Schema: z.ZodType<SignalDelivery_Select['isPremium']> =
    SignalDelivery_Select_Schema.shape.isPremium;

export type McpSignal = z.infer<typeof McpSignal_Schema>;
export type McpProjectContext = z.infer<typeof McpProjectContext_Schema>;
export type McpSignalQuery = z.infer<typeof McpSignalQuery_Schema>;
export type McpSignalDelivery = z.infer<typeof McpSignalDelivery_Schema>;
