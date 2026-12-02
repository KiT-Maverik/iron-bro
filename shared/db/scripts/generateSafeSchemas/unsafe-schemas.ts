import {
    ReviewChecks_Table,
    ReviewSessions_Table,
    Signals_Table,
    SignalSets_Table,
    Books_Table,
    SignalBooks_Table,
    SignalProposals_Table,
    Subscriptions_Table,
    Users_Table,
    ReporterProfiles_Table,
} from '@tables/restricted';

import { fromTable } from './utils/fromTable';

// All six persisted entities are inputs to the existing Drizzle-to-Zod generator.
export const Signal_Schemas = fromTable('Signal', Signals_Table);
export const SignalSet_Schemas = fromTable('SignalSet', SignalSets_Table);
export const Book_Schemas = fromTable('Book', Books_Table);
export const SignalBook_Schemas = fromTable('SignalBook', SignalBooks_Table);
export const ReviewSession_Schemas = fromTable('ReviewSession', ReviewSessions_Table);
export const ReviewCheck_Schemas = fromTable('ReviewCheck', ReviewChecks_Table);
export const User_Schemas = fromTable('User', Users_Table);
export const SignalProposal_Schemas = fromTable('SignalProposal', SignalProposals_Table);
export const Subscription_Schemas = fromTable('Subscription', Subscriptions_Table);

export const ReporterProfile_Schemas = fromTable('ReporterProfile', ReporterProfiles_Table);
