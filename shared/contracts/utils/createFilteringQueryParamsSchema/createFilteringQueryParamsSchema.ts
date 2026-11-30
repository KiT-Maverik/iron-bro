import { z, type ZodType } from 'zod';

import {
    bulkFilterOperators,
    dateFilterOperators,
    numberFilterOperators,
    rangeFilterOperators,
    stringFilterOperators,
} from '@art/db/safe';

import type {
    BulkFilter,
    DateFilter,
    Filter,
    Filter_Clause,
    FilterFieldKeys,
    FilterValue,
    NumberFilter,
    RangeFilter,
    StringFilter,
} from '@art/db/safe/types';

export type FilteringFieldsConfig = {
    string?: FilterFieldKeys;
    number?: FilterFieldKeys;
    date?: FilterFieldKeys;
    bulk?: FilterFieldKeys;
    range?: FilterFieldKeys;
};

type FieldsUnion<TFields extends FilterFieldKeys | undefined> = TFields extends FilterFieldKeys
    ? TFields[number]
    : never;

type FilterFromConfig<TConfig extends FilteringFieldsConfig> =
    | StringFilter<FieldsUnion<TConfig['string']>>
    | NumberFilter<FieldsUnion<TConfig['number']>>
    | DateFilter<FieldsUnion<TConfig['date']>>
    | BulkFilter<FieldsUnion<TConfig['bulk']>>
    | RangeFilter<FieldsUnion<TConfig['range']>>;

const filterValueSchema = z.union([z.string(), z.array(z.string())]) satisfies ZodType<FilterValue>;

const createStringFilterSchema = <const TFields extends FilterFieldKeys>(fields: TFields) =>
    z.object({
        field: z.enum(fields),

        operator: z.enum(stringFilterOperators),

        value: filterValueSchema.optional(),
    }) satisfies ZodType<StringFilter<TFields[number]>>;

const createNumberFilterSchema = <const TFields extends FilterFieldKeys>(fields: TFields) =>
    z.object({
        field: z.enum(fields),

        operator: z.enum(numberFilterOperators),

        value: filterValueSchema.optional(),
    }) satisfies ZodType<NumberFilter<TFields[number]>>;

const createDateFilterSchema = <const TFields extends FilterFieldKeys>(fields: TFields) =>
    z.object({
        field: z.enum(fields),

        operator: z.enum(dateFilterOperators),

        value: filterValueSchema.optional(),
    }) satisfies ZodType<DateFilter<TFields[number]>>;

const createBulkFilterSchema = <const TFields extends FilterFieldKeys>(fields: TFields) =>
    z.object({
        field: z.enum(fields),

        operator: z.enum(bulkFilterOperators),

        value: filterValueSchema.optional(),
    }) satisfies ZodType<BulkFilter<TFields[number]>>;

const createRangeFilterSchema = <const TFields extends FilterFieldKeys>(fields: TFields) =>
    z.object({
        field: z.enum(fields),

        operator: z.enum(rangeFilterOperators),

        value: filterValueSchema.optional(),
    }) satisfies ZodType<RangeFilter<TFields[number]>>;

export const createFiltering_QueryParams_Schema = <const TConfig extends FilteringFieldsConfig>(config: TConfig) => {
    const filterSchemas: ZodType<Filter>[] = [];

    if (config.string) {
        filterSchemas.push(createStringFilterSchema(config.string));
    }

    if (config.number) {
        filterSchemas.push(createNumberFilterSchema(config.number));
    }

    if (config.date) {
        filterSchemas.push(createDateFilterSchema(config.date));
    }

    if (config.bulk) {
        filterSchemas.push(createBulkFilterSchema(config.bulk));
    }

    if (config.range) {
        filterSchemas.push(createRangeFilterSchema(config.range));
    }

    if (filterSchemas.length === 0) {
        throw new Error('At least one filter field group must be provided.');
    }

    const genericFilterSchema =
        filterSchemas.length === 1
            ? filterSchemas[0]!
            : z.union(filterSchemas as [ZodType<Filter>, ZodType<Filter>, ...ZodType<Filter>[]]);

    const filterSchema = genericFilterSchema as ZodType<FilterFromConfig<TConfig>>;

    return z.object({
        filters: z.array(filterSchema).optional(),
    }) satisfies ZodType<Filter_Clause<FilterFromConfig<TConfig>>>;
};
