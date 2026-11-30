import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

type UntypedCreateSchema = (table: unknown) => unknown;
const createInsertSchemaUntyped = createInsertSchema as UntypedCreateSchema;
const createSelectSchemaUntyped = createSelectSchema as UntypedCreateSchema;

export type TableSchemaSource = {
    kind: 'fromTable';
    entityName: string;
    table: unknown;
};

export const fromTable = <TTable>(entityName: string, table: TTable): TableSchemaSource => ({
    kind: 'fromTable',
    entityName,
    table,
});

export const isTableSchemaSource = (value: unknown): value is TableSchemaSource => {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Partial<TableSchemaSource>;
    return candidate.kind === 'fromTable' && typeof candidate.entityName === 'string' && 'table' in candidate;
};

export const expandTableSchemaSource = ({ entityName, table }: TableSchemaSource): Array<[string, unknown]> => [
    [`${entityName}_Insert_Schema`, createInsertSchemaUntyped(table)],
    [`${entityName}_Select_Schema`, createSelectSchemaUntyped(table)],
];
