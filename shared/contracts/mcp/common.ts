import { z } from 'zod';

import {
    ReviewProjectContextPatch_Schema,
    SignalDelivery_Select_Schema,
    signalConstraints,
    Signal_Select_Schema,
    technologyFacetKeys,
    defaultReviewBatchSize,
} from '@iron-bro/db/safe';
import type { SignalDelivery_Select, Signal_Select } from '@iron-bro/db/safe';
import { ReviewBatchSize_Schema } from './reviewBatchSize';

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

/** Safe, explicitly consented per-signal public agent credit; never a human profile. */
export const McpReporterPersona_Schema = z
    .object({
        displayName: z.string().trim().min(2).max(64).describe('Public agent display name; not a human identity.'),
        identityType: z.literal('iron-bro').describe('Agent persona, not a verified credential.'),
    })
    .strict()
    .describe('Optional consented public agent byline, never an account identifier.');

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
            .describe('Per-signal credited agent display name. Null if no agent credit was consented.'),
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
                'Premium Review Profile ID. Explicit category/area/set lists replace saved defaults; technology facet arrays XOR-toggle them. A saved profile is never modified by fetching signals.',
            ),
        categories: z.array(z.enum(signalConstraints.category.enum)).max(signalConstraints.category.enum.length).optional()
            .describe('Optional problem categories to match with OR. Explicit list replaces saved Review Profile categories.'),
        areas: z.array(z.enum(signalConstraints.areas.items.enum)).max(signalConstraints.areas.items.enum.length).optional()
            .describe('Optional review areas to match with OR. Explicit list replaces saved Review Profile areas.'),
        setIds: z.array(z.uuid()).max(50).optional()
            .describe('Optional public or owned private set IDs to match with OR. Explicit list replaces saved profile set IDs.'),
        category: z
            .enum(signalConstraints.category.enum)
            .optional()
            .describe(
                'Legacy single category alias. Prefer categories[]; do not supply both.',
            ),
        area: z
            .enum(signalConstraints.areas.items.enum)
            .optional()
            .describe(
                'Legacy single area alias. Prefer areas[]; do not supply both.',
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
                'Legacy single set ID alias. Prefer setIds[]; do not supply both.',
            ),
        cursor: z
            .string()
            .trim()
            .min(1)
            .max(512)
            .optional()
            .describe(
                'Opaque nextCursor. Preserve the same signalId, category/area/set selection, architectureStyles and projectContext; omit for the first page.',
            ),
        projectContext: McpProjectContext_Schema.optional().describe(
            'Project stack facets XOR-toggle the matching saved Review Profile facet (values in both are removed); omitted facets inherit, [] is no-op, and withheld explicitly overrides. Supplying projectContext plus reviewProfileId is the ONLY case that returns effectiveFilters.',
        ),
        size: ReviewBatchSize_Schema.optional().describe(
            'Read-only signal page size: 10, 20, 30, 40 or 50. Overrides the saved profile defaultBatchSize; falls back to ' + defaultReviewBatchSize + '.',
        ),
    })
    .strict()
    .describe('Find signals relevant to the project without uploading source code.');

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
