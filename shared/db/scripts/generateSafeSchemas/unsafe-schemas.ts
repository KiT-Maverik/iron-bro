import {
    CreditTransactions_Table,
    ReviewChecks_Table,
    ReviewSessions_Table,
    Signals_Table,
    Subscriptions_Table,
    Users_Table,
} from '@tables/restricted';

import { fromTable } from './utils/fromTable';

// All six persisted entities are inputs to the existing Drizzle-to-Zod generator.
export const Signal_Schemas = fromTable('Signal', Signals_Table);
export const ReviewSession_Schemas = fromTable('ReviewSession', ReviewSessions_Table);
export const ReviewCheck_Schemas = fromTable('ReviewCheck', ReviewChecks_Table);
export const User_Schemas = fromTable('User', Users_Table);
export const CreditTransaction_Schemas = fromTable('CreditTransaction', CreditTransactions_Table);
export const Subscription_Schemas = fromTable('Subscription', Subscriptions_Table);
