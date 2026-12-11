import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

type SchemaOverrides = { insert?: Record<string, unknown>; select?: Record<string, unknown> };
type UntypedCreateSchema = (table: unknown, overrides?: Record<string, unknown>) => unknown;
const createInsertSchemaUntyped = createInsertSchema as UntypedCreateSchema;
const createSelectSchemaUntyped = createSelectSchema as UntypedCreateSchema;

export type TableSchemaSource = {
    kind: 'fromTable';
    entityName: string;
    table: unknown;
    overrides?: SchemaOverrides;
};

export const fromTable = <TTable>(
    entityName: string,
    table: TTable,
    overrides?: SchemaOverrides,
): TableSchemaSource => ({
    kind: 'fromTable',
    entityName,
    table,
    overrides,
});

export const isTableSchemaSource = (value: unknown): value is TableSchemaSource => {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Partial<TableSchemaSource>;
    return candidate.kind === 'fromTable' && typeof candidate.entityName === 'string' && 'table' in candidate;
};

export const expandTableSchemaSource = ({
    entityName,
    table,
    overrides,
}: TableSchemaSource): Array<[string, unknown]> => [
    [`${entityName}_Insert_Schema`, createInsertSchemaUntyped(table, overrides?.insert)],
    [`${entityName}_Select_Schema`, createSelectSchemaUntyped(table, overrides?.select)],
];
