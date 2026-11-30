import { getTableName, sql, type SQL } from 'drizzle-orm';
import { check, type AnyPgColumn } from 'drizzle-orm/pg-core';

const createName = (column: AnyPgColumn, type: string): string => {
    const tableName = getTableName(column.table);

    return `constraint:${tableName}/${column.name}/${type}`;
};

/**
 * Generate SQL column reference with optional trim() wrapper.
 * Uses raw SQL to avoid parameterization in DDL statements.
 */
const getColumnRef = (column: AnyPgColumn, trim: boolean): string => {
    const tableName = getTableName(column.table);
    const columnRef = `"${tableName}"."${column.name}"`;
    return trim ? `trim(${columnRef})` : columnRef;
};

/**
 * Generate SQL item reference for array unnest operations.
 * Uses raw SQL to avoid parameterization in DDL statements.
 */
const getItemRef = (trim: boolean): string => (trim ? `trim(item)` : `item`);

/**
 * Escape and quote string literals for SQL.
 */
const escapeSqlString = (value: string): string => {
    return `'${value.replace(/'/g, "''")}'`;
};

export const minLength = (column: AnyPgColumn, minLength: number, trim = false) =>
    check(createName(column, 'min_length'), sql.raw(`char_length(${getColumnRef(column, trim)}) >= ${minLength}`));

export const maxLength = (column: AnyPgColumn, maxLength: number, trim = false) =>
    check(createName(column, 'max_length'), sql.raw(`char_length(${getColumnRef(column, trim)}) <= ${maxLength}`));

export const minValue = (column: AnyPgColumn, min: number) =>
    check(createName(column, 'min'), sql.raw(`"${getTableName(column.table)}"."${column.name}" >= ${min}`));

export const maxValue = (column: AnyPgColumn, max: number) =>
    check(createName(column, 'max'), sql.raw(`"${getTableName(column.table)}"."${column.name}" <= ${max}`));

export const enumValues = (column: AnyPgColumn, values: readonly string[], trim = false) => {
    const tableName = getTableName(column.table);
    const columnRef = getColumnRef(column, trim);
    const valueLiterals = values.map(escapeSqlString).join(', ');
    return check(createName(column, 'enum'), sql.raw(`${columnRef} IN (${valueLiterals})`));
};

export const regex = (column: AnyPgColumn, pattern: RegExp, trim = false) =>
    check(
        createName(column, 'regex'),
        sql.raw(`${getColumnRef(column, trim)} ~ '${pattern.source.replace(/'/g, "''")}'`),
    );

export const minItems = (column: AnyPgColumn, minItems: number) =>
    check(
        createName(column, 'min_items'),
        sql.raw(`cardinality("${getTableName(column.table)}"."${column.name}") >= ${minItems}`),
    );

export const maxItems = (column: AnyPgColumn, maxItems: number) =>
    check(
        createName(column, 'max_items'),
        sql.raw(`cardinality("${getTableName(column.table)}"."${column.name}") <= ${maxItems}`),
    );

/**
 * PostgreSQL does not support subqueries in CHECK constraints.
 * Array item validation is handled entirely at the application layer with Zod.
 * These functions are retained for API compatibility but should not be called.
 */
export const noDuplicates = (): any => {
    throw new Error('noDuplicates checks are not supported at the database level. Use Zod validation instead.');
};

export const itemMinLength = (): any => {
    throw new Error('itemMinLength checks are not supported at the database level. Use Zod validation instead.');
};

export const itemMaxLength = (): any => {
    throw new Error('itemMaxLength checks are not supported at the database level. Use Zod validation instead.');
};

export const itemEnumValues = (): any => {
    throw new Error('itemEnumValues checks are not supported at the database level. Use Zod validation instead.');
};

export const itemRegex = (): any => {
    throw new Error('itemRegex checks are not supported at the database level. Use Zod validation instead.');
};
