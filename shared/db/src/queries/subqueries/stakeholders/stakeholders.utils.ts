import { sql } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

import { Users_Table } from '@tables/restricted';
import type { ObjectAsSQL } from '@db-types/safe';
import { getColumnRef } from '@utils/safe';

import type { ArtStakeholders_Subquery, UserSummary_Fragment } from '../types.js';

export const stakeholders_Subquery = (
    authorIdColumn: AnyPgColumn,
    ownerIdColumn: AnyPgColumn,
): ObjectAsSQL<ArtStakeholders_Subquery> => {
    return {
        author: sql<UserSummary_Fragment>`(
			SELECT json_build_object(
				'id', ${Users_Table.id},
				'displayName', ${Users_Table.displayName},
				'avatar', ${Users_Table.avatar}
			)
			FROM ${Users_Table}
			WHERE ${Users_Table.id} = ${sql.raw(getColumnRef(authorIdColumn))}
		)`,
        owner: sql<UserSummary_Fragment>`(
			SELECT json_build_object(
				'id', ${Users_Table.id},
				'displayName', ${Users_Table.displayName},
				'avatar', ${Users_Table.avatar}
			)
			FROM ${Users_Table}
			WHERE ${Users_Table.id} = ${sql.raw(getColumnRef(ownerIdColumn))}
		)`,
    };
};
