import { getTableName } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

export const getColumnRef = (column: AnyPgColumn): string => {
    const tableName = getTableName(column.table);

    return `"${tableName}"."${column.name}"`;
};
