import { Signals_Table } from '@tables/restricted';

import { fromTable } from './utils/fromTable';

// The generator intentionally has exactly one source entity.
export const Signal_Schemas = fromTable('Signal', Signals_Table);
