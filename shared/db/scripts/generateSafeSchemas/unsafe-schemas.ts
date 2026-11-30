import { ReviewChecks_Table, ReviewSessions_Table, Signals_Table } from '@tables/restricted';

import { fromTable } from './utils/fromTable';

// All three persisted entities are inputs to the existing Drizzle-to-Zod generator.
export const Signal_Schemas = fromTable('Signal', Signals_Table);
export const ReviewSession_Schemas = fromTable('ReviewSession', ReviewSessions_Table);
export const ReviewCheck_Schemas = fromTable('ReviewCheck', ReviewChecks_Table);
