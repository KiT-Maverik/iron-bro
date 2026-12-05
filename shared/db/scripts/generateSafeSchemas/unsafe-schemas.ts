import { z } from 'zod';
import { signalConstraints } from '../../src/constants/signal.constraints';
import { ReviewProjectContextPatch_Schema } from '../../src/schemas/reviewReport.schema';

import {
    ReviewChecks_Table,
    ReviewSessions_Table,
    ReviewSessionSignals_Table,
    ReviewAgentAssignments_Table,
    SignalDeliveries_Table,
    ReviewProfiles_Table,
    ThresholdPolicies_Table,
    ContributionRestrictions_Table,
    ThresholdRules_Table,
    ReviewCiTokens_Table,
    ReviewWebLoginCodes_Table,
    ReviewWebSessions_Table,
    PrivateSignalSets_Table,
    PrivateSignalSetMembers_Table,
    Signals_Table,
    SignalSets_Table,
    Books_Table,
    SignalProposals_Table,
    Subscriptions_Table,
    Users_Table,
    ReporterProfiles_Table,
    PlatformFeedback_Table,
    Publications_Table,
    ReviewSessionStatistics_Table,
} from '@tables/restricted';

import { fromTable } from './utils/fromTable';

// Drizzle's generic JSONB schema accepts arbitrary JSON values. Override JSONB columns
// with structural schemas so the generated contracts match the persisted domain types.
// Stronger authoring-time attribution validation remains in SignalAttribution_Schema.
const reporterStructure = z.object({ firstName: z.string(), lastName: z.string(), linkedinId: z.string() }).strict();
const attributionOverrides = {
    insert: {
        reporter: reporterStructure.nullable().optional(),
    },
    select: {
        reporter: reporterStructure.nullable(),
    },
};

// Persisted JSONB payloads have stricter types than Drizzle's generic JSON union.
const objectSnapshot = z.record(z.string(), z.unknown());
const profileConfig = z
    .object({
        category: z.enum(signalConstraints.category.enum).optional(),
        area: z.enum(signalConstraints.areas.items.enum).optional(),
        setId: z.uuid().optional(),
        architectureStyles: z.array(z.string()).optional(),
        projectContext: ReviewProjectContextPatch_Schema.optional(),
        defaultMode: z.enum(['random', 'balanced', 'unexplored', 'regression']).optional(),
        defaultSize: z.number().int().min(1).max(10).optional(),
    })
    .strict();

// The schema emitter intentionally cannot serialize custom privacy refinements.
// Keep these as pure structural DB projections. Report ingestion applies the
// complete CheckModelProvenance_Schema, including anti-PII and consistency rules.
const modelIdentityStructure = z
    .object({
        name: z.string().min(1).max(128),
        evidence: z.enum(['api-metadata', 'repository-metadata', 'owner-attested', 'agent-attested']),
    })
    .strict();
const modelProvenanceStructure = z
    .object({
        reviewingModel: modelIdentityStructure.optional(),
        generatingModel: modelIdentityStructure.optional(),
        fixingModel: modelIdentityStructure.optional(),
        codeOrigin: z.enum(['human', 'ai', 'mixed', 'unknown']).optional(),
    })
    .strict();

// All persisted entities are inputs to the Drizzle-to-Zod generator.
export const Signal_Schemas = fromTable('Signal', Signals_Table, attributionOverrides);
export const SignalSet_Schemas = fromTable('SignalSet', SignalSets_Table);
export const Book_Schemas = fromTable('Book', Books_Table);
export const Publication_Schemas = fromTable('Publication', Publications_Table);
export const ReviewSessionStatistic_Schemas = fromTable('ReviewSessionStatistic', ReviewSessionStatistics_Table);
export const ReviewSessionSignal_Schemas = fromTable('ReviewSessionSignal', ReviewSessionSignals_Table);
export const ReviewAgentAssignment_Schemas = fromTable('ReviewAgentAssignment', ReviewAgentAssignments_Table);
export const ReviewSession_Schemas = fromTable('ReviewSession', ReviewSessions_Table, {
    insert: {
        profileSnapshot: objectSnapshot.nullable().optional(),
        selectionSnapshot: objectSnapshot.nullable().optional(),
    },
    select: { profileSnapshot: objectSnapshot.nullable(), selectionSnapshot: objectSnapshot.nullable() },
});
export const SignalDelivery_Schemas = fromTable('SignalDelivery', SignalDeliveries_Table, {
    insert: {
        projectContext: ReviewProjectContextPatch_Schema.optional(),
        selectionSnapshot: objectSnapshot.nullable().optional(),
    },
    select: { projectContext: ReviewProjectContextPatch_Schema, selectionSnapshot: objectSnapshot.nullable() },
});
export const ReviewProfile_Schemas = fromTable('ReviewProfile', ReviewProfiles_Table, {
    insert: { config: profileConfig.optional() },
    select: { config: profileConfig },
});
export const ReviewCheck_Schemas = fromTable('ReviewCheck', ReviewChecks_Table, {
    insert: { modelProvenance: modelProvenanceStructure.nullable().optional() },
    select: { modelProvenance: modelProvenanceStructure.nullable() },
});
export const User_Schemas = fromTable('User', Users_Table);
export const SignalProposal_Schemas = fromTable('SignalProposal', SignalProposals_Table, attributionOverrides);
export const Subscription_Schemas = fromTable('Subscription', Subscriptions_Table);

export const ReporterProfile_Schemas = fromTable('ReporterProfile', ReporterProfiles_Table);

export const PrivateSignalSet_Schemas = fromTable('PrivateSignalSet', PrivateSignalSets_Table);
export const PrivateSignalSetMember_Schemas = fromTable('PrivateSignalSetMember', PrivateSignalSetMembers_Table);

export const ReviewCiToken_Schemas = fromTable('ReviewCiToken', ReviewCiTokens_Table);

export const ReviewWebLoginCode_Schemas = fromTable('ReviewWebLoginCode', ReviewWebLoginCodes_Table);
export const ReviewWebSession_Schemas = fromTable('ReviewWebSession', ReviewWebSessions_Table);

export const PlatformFeedback_Schemas = fromTable('PlatformFeedback', PlatformFeedback_Table);

export const ThresholdPolicy_Schemas = fromTable('ThresholdPolicy', ThresholdPolicies_Table);
export const ThresholdRule_Schemas = fromTable('ThresholdRule', ThresholdRules_Table);

export const ContributionRestriction_Schemas = fromTable('ContributionRestriction', ContributionRestrictions_Table);
