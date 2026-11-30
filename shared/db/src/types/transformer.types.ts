import type { SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

export type ObjectAsSQL<Shape> = {
    [K in keyof Shape]: SQL<Shape[K]> | SQL.Aliased<Shape[K]>;
};

export type ObjectAsProjection<Shape> = {
    [K in keyof Shape]: AnyPgColumn | SQL<Shape[K]> | SQL.Aliased<Shape[K]>;
};

export type ObjectWithShape<Shape, TValue = unknown> = {
    [K in keyof Shape]: TValue;
};

export type ObjectValuesAsNumber<TObject extends object> = {
    [TKey in keyof TObject]: number;
};

export type StringNumberAsNumber<TValue> = TValue extends string
    ? TValue extends `${infer TNumber extends number}`
        ? TNumber
        : number
    : TValue;

export type ObjectStringNumbersAsNumbers<TObject extends object> = {
    [TKey in keyof TObject]: StringNumberAsNumber<TObject[TKey]>;
};

/**
 * Converts DB schema types (Select/Insert) to network payload format.
 * Transforms Date objects to ISO string format for JSON serialization.
 *
 * @param DBSchema - Database type from Select or Insert schema (from InferSelect/InferInsert)
 */
type TransformDateToString<T> = T extends Date
    ? string
    : T extends Date | null
      ? string | null
      : T extends Date | undefined
        ? string | undefined
        : T extends Date | null | undefined
          ? string | null | undefined
          : T extends object | null | undefined
            ? T extends null
                ? null
                : T extends undefined
                  ? undefined
                  : T extends object
                    ? DatabaseAsNetworkPayload<T>
                    : T
            : T;

export type DatabaseAsNetworkPayload<DBSchema extends object> = {
    [K in keyof DBSchema]: TransformDateToString<DBSchema[K]>;
};
