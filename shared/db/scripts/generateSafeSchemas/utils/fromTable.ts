import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

import type { RefinementConfig } from '@db-types/safe';
import { refinementEngine } from '@utils/safe';

type UntypedCreateSchema = (table: unknown, refinements?: unknown) => unknown;

const createInsertSchemaUntyped = createInsertSchema as UntypedCreateSchema;
const createSelectSchemaUntyped = createSelectSchema as UntypedCreateSchema;

type ConfigKey<TConfig extends RefinementConfig> = Extract<keyof TConfig, string>;

type RefinementTable<TConfig extends RefinementConfig> = {
    [K in ConfigKey<TConfig>]: AnyPgColumn;
};

export type TableSchemaSource = {
    kind: 'fromTable';
    entityName: string;
    table: unknown;
    constraints?: RefinementConfig;
};

export function fromTable<TTable>(entityName: string, table: TTable): TableSchemaSource;
export function fromTable<const TConfig extends RefinementConfig, TTable extends RefinementTable<TConfig>>(
    entityName: string,
    table: TTable,
    constraints: TConfig,
): TableSchemaSource;
export function fromTable(entityName: string, table: unknown, constraints?: RefinementConfig): TableSchemaSource {
    return {
        kind: 'fromTable',
        entityName,
        table,
        constraints,
    };
}

export const isTableSchemaSource = (value: unknown): value is TableSchemaSource => {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const candidate = value as Partial<TableSchemaSource>;

    return candidate.kind === 'fromTable' && typeof candidate.entityName === 'string' && 'table' in candidate;
};

export const expandTableSchemaSource = ({ entityName, table, constraints }: TableSchemaSource): Array<[string, unknown]> => {
    const refinements = (() => {
        if (!constraints) {
            return undefined;
        }

        const { refine } = refinementEngine(constraints);
        refine.db(table as Record<string, AnyPgColumn>);

        return refine.zod();
    })();

    return [
        [
            `${entityName}_Insert_Schema`,
            refinements ? createInsertSchemaUntyped(table, refinements) : createInsertSchemaUntyped(table),
        ],
        [
            `${entityName}_Select_Schema`,
            refinements ? createSelectSchemaUntyped(table, refinements) : createSelectSchemaUntyped(table),
        ],
    ];
};


