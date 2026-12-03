import { z } from 'zod';
import { ReviewProjectContextPatch_Schema } from '../../src/schemas/reviewReport.schema';

import {
    ReviewChecks_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    ReviewProfiles_Table,
    ReviewCiTokens_Table,
    PrivateSignalSets_Table,
    PrivateSignalSetMembers_Table,
    Signals_Table,
    SignalSets_Table,
    Books_Table,
    SignalProposals_Table,
    Subscriptions_Table,
    Users_Table,
    ReporterProfiles_Table,
} from '@tables/restricted';

import { fromTable } from './utils/fromTable';

// Drizzle's generic JSONB schema accepts arbitrary JSON values. Override JSONB columns
// with structural schemas so the generated contracts match the persisted domain types.
// Stronger authoring-time attribution validation remains in SignalAttribution_Schema.
const publicationStructure = z.object({ title: z.string(), link: z.url() }).strict();
const reporterStructure = z.object({ firstName: z.string(), lastName: z.string(), linkedinId: z.string() }).strict();
const attributionOverrides = {
    insert: {
        supportingPublications: z.array(publicationStructure).nullable().optional(),
        reporter: reporterStructure.nullable().optional(),
    },
    select: {
        supportingPublications: z.array(publicationStructure).nullable(),
        reporter: reporterStructure.nullable(),
    },
};

// All persisted entities are inputs to the Drizzle-to-Zod generator.
export const Signal_Schemas = fromTable('Signal', Signals_Table, attributionOverrides);
export const SignalSet_Schemas = fromTable('SignalSet', SignalSets_Table);
export const Book_Schemas = fromTable('Book', Books_Table);
export const ReviewSession_Schemas = fromTable('ReviewSession', ReviewSessions_Table);
export const SignalDelivery_Schemas = fromTable('SignalDelivery', SignalDeliveries_Table, {
    insert: { projectContext: ReviewProjectContextPatch_Schema.optional() },
    select: { projectContext: ReviewProjectContextPatch_Schema },
});
export const ReviewProfile_Schemas = fromTable('ReviewProfile', ReviewProfiles_Table);
export const ReviewCheck_Schemas = fromTable('ReviewCheck', ReviewChecks_Table);
export const User_Schemas = fromTable('User', Users_Table);
export const SignalProposal_Schemas = fromTable('SignalProposal', SignalProposals_Table, attributionOverrides);
export const Subscription_Schemas = fromTable('Subscription', Subscriptions_Table);

export const ReporterProfile_Schemas = fromTable('ReporterProfile', ReporterProfiles_Table);

export const PrivateSignalSet_Schemas = fromTable('PrivateSignalSet', PrivateSignalSets_Table);
export const PrivateSignalSetMember_Schemas = fromTable('PrivateSignalSetMember', PrivateSignalSetMembers_Table);

export const ReviewCiToken_Schemas = fromTable('ReviewCiToken', ReviewCiTokens_Table);
