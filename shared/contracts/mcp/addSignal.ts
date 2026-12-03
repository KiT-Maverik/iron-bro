import { z } from 'zod';

import { SignalProposalAuthoring_Schema, SignalProposal_Select_Schema, signalConstraints } from '@iron-bro/db/safe';
import type { SignalProposal_Insert } from '@iron-bro/db/safe';

import { McpPublication_Schema } from './common';

/** The service owns identity, moderation status, timestamps and approval state. */
const authoring = SignalProposalAuthoring_Schema.omit({
    id: true,
    reporterUserId: true,
    reporter: true,
    status: true,
    approvedSignalId: true,
    createdAt: true,
    reviewedAt: true,
}).strict();

const attributionConsent = z
    .boolean()
    .describe(
        'Required explicit decision. True only after the authenticated human consents to associating THIS proposal with their existing reporter profile. Otherwise false. Never infer consent.',
    );

export const AddSignal_Input_Schema = authoring
    .safeExtend({
        attributeToMyAccount: attributionConsent,
        name: authoring.shape.name.describe(
            'Short and specific proposed signal name, not a generic best-practice slogan.',
        ),
        summary: authoring.shape.summary.describe(
            'Concise description of the engineering problem and why it deserves investigation.',
        ),
        source: authoring.shape.source.describe(
            'Use human only when genuinely raised or confirmed by a human; otherwise use ai. Do not fabricate provenance.',
        ),
        category: authoring.shape.category.describe(
            'One primary problem category. If no category fits, explain the taxonomy gap and propose a new one to the human before submitting; never force a poor match.',
        ),
        areas: authoring.shape.areas.describe(
            'Required non-empty set of review surfaces. Use cross-cutting alone only when not limited to a specific area. If no area fits, recommend a new area to the human before submitting.',
        ),
        architectureStyles: authoring.shape.architectureStyles.describe(
            'Optional architectural applicability. Suggested values: monolith, modular-monolith, microservices, microfrontends, serverless, event-driven, other (for known but unlisted styles), and agnostic. Empty or omitted means not classified, NOT universal. Use agnostic alone when the signal truly applies across architectural styles.',
        ),
        languages: authoring.shape.languages.describe(
            'Applicable languages, or agnostic alone. New language strings are allowed.',
        ),
        frameworks: authoring.shape.frameworks.describe(
            'Applicable frameworks, or agnostic alone. New framework strings are allowed.',
        ),
        runtimes: authoring.shape.runtimes.describe(
            'Applicable runtimes; open-ended technology strings are permitted.',
        ),
        ecosystems: authoring.shape.ecosystems.describe(
            'Applicable package ecosystems, or an empty list if none apply.',
        ),
        tools: authoring.shape.tools.describe('Tools relevant to this proposed pattern.'),
        agentEnvironments: authoring.shape.agentEnvironments.describe(
            'AI agents or harnesses relevant to the proposed pattern.',
        ),
        description: authoring.shape.description.describe(
            'Optional detailed explanation of the signal; avoid confidential repository information.',
        ),
        problem: authoring.shape.problem.describe(
            'Concrete behavior that warrants investigation and its engineering context.',
        ),
        consequences: authoring.shape.consequences.describe('What may go wrong if the practice is present.'),
        detection: authoring.shape.detection.describe(
            'How another agent or engineer can verify the pattern in their own code.',
        ),
        remediation: authoring.shape.remediation.describe(
            'Actionable ways to fix the underlying problem when applicable.',
        ),
        exceptions: authoring.shape.exceptions.describe(
            'Legitimate situations where the practice is acceptable; avoid rigid prohibitions.',
        ),
        supportingPublications: z
            .array(McpPublication_Schema)
            .min(signalConstraints.supportingPublications.minItems)
            .nullable()
            .describe(
                'Required decision: at least one {title, link} source, or explicit null if none are available. Never omit or invent references.',
            ),
    })
    .refine(
        (value) => value.areas.length > 0 && new Set(value.areas).size === value.areas.length &&
            (!value.areas.includes('cross-cutting') || value.areas.length === 1),
        { path: ['areas'], message: 'Areas must be non-empty and unique; cross-cutting must be used alone' },
    )
    .describe(
        'Propose a NEW candidate engineering signal for editorial review. This does not publish a signal. Check for duplicates and taxonomy fit; if no category/area fits, propose an extension to the human instead of misclassifying. Support with evidence when possible and explicitly decide on supporting publications and whether to link this proposal to the authenticated reporter account.',
    );

// Enforce compatibility with the table-inferred insert data; server-only keys excluded.
type PublicProposalFields = Omit<
    SignalProposal_Insert,
    'id' | 'reporterUserId' | 'reporter' | 'status' | 'approvedSignalId' | 'createdAt' | 'reviewedAt'
>;
export const AddSignalDatabaseProjection: z.ZodType<PublicProposalFields & { attributeToMyAccount: boolean }> =
    AddSignal_Input_Schema;

/**
 * Enforce the full DB authoring contract again at the server boundary.
 * This validator preserves the strict publication contract at the backend
 * boundary. Reporter identity and account IDs are not accepted through MCP;
 * only the authenticated server can associate the submitted proposal.
 */
export const AddSignal_Validation_Schema = authoring.safeExtend({ attributeToMyAccount: attributionConsent })
    .refine((value) => value.areas.length > 0 && new Set(value.areas).size === value.areas.length &&
        (!value.areas.includes('cross-cutting') || value.areas.length === 1),
    { path: ['areas'], message: 'Areas must be unique; cross-cutting must be used alone' });

export const AddSignal_Output_Schema = z
    .object({
        proposalId: SignalProposal_Select_Schema.shape.id.describe('UUID of the queued signal proposal.'),
        status: z.literal('pending').describe('The proposal awaits editorial review; it is not published or verified.'),
        message: z.string().describe('Short acknowledgment of the submitted proposal and moderation step.'),
    })
    .strict()
    .describe('Result of submitting a proposed signal to the editorial queue.');

export type AddSignal_Input = z.input<typeof AddSignal_Input_Schema>;
export type AddSignal_Output = z.output<typeof AddSignal_Output_Schema>;
