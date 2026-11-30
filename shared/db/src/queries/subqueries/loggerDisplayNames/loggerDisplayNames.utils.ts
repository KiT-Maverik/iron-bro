import { sql } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

import { Users_Table } from '@tables/restricted';
import type { ObjectAsSQL } from '@db-types/safe';
import { getColumnRef } from '@utils/safe';

import type { LoggerDisplayNames_Subquery } from '../types.js';

export const loggerDisplayNames_Subquery = (
    createdByIdColumn: AnyPgColumn,
    modifiedByIdColumn: AnyPgColumn,
): ObjectAsSQL<LoggerDisplayNames_Subquery> => {
    return {
        createdBy: sql<string>`(
			SELECT ${Users_Table.displayName}
			FROM ${Users_Table}
			WHERE ${Users_Table.id} = ${sql.raw(getColumnRef(createdByIdColumn as AnyPgColumn))}
		)`,
        modifiedBy: sql<string>`(
			SELECT ${Users_Table.displayName}
			FROM ${Users_Table}
			WHERE ${Users_Table.id} = ${sql.raw(getColumnRef(modifiedByIdColumn as AnyPgColumn))}
		)`,
    };
};
