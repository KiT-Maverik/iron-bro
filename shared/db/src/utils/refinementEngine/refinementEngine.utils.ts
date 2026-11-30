import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { z, type ZodArray, type ZodNumber, type ZodString, type ZodType } from 'zod';

import type {
    ArrayRefinementOptions,
    NumberRefinementOptions,
    LiteralStringTuple,
    RefinementConfig,
    StringRefinementOptions,
} from '@db-types/safe';

import * as dbChecks from './dbChecks/dbChecks.utils';

type RefinementOption = RefinementConfig[string];
type StringTransformOptions = NonNullable<StringRefinementOptions['normalize']>;

/**
 * String keys declared in the refinement config.
 */
type ConfigKey<TConfig extends RefinementConfig> = Extract<keyof TConfig, string>;

/**
 * A table passed to refine.db() must contain every column declared in the
 * refinement config. The table may contain additional columns.
 */
type RefinementTable<TConfig extends RefinementConfig> = {
    [K in ConfigKey<TConfig>]: AnyPgColumn;
};

/**
 * drizzle-zod supports either a callback that extends the generated schema or
 * a complete schema override.
 *
 * `any` is intentional only at this internal boundary because the exact schema
 * passed by drizzle-zod depends on the corresponding Drizzle column type.
 */
type ZodRefinement = ZodType | ((schema: any) => ZodType);

/**
 * Preserve the exact config keys. Do not widen this to
 * Record<string, ZodRefinement>; drizzle-zod uses the object keys as field
 * names and arbitrary keys would weaken the type contract.
 */
type ZodRefinements<TConfig extends RefinementConfig> = {
    [K in ConfigKey<TConfig>]?: ZodRefinement;
};

/**
 * Metadata for refinement semantics that cannot be reconstructed reliably
 * from Zod's runtime definition alone.
 *
 * Native Zod operations remain the source of runtime behavior. Metadata is a
 * parallel code-generation hint: normalize records the meaning of Zod's
 * generic overwrite checks, while validateAs and noDuplicates describe custom
 * refinement boundaries.
 */
type GeneratorMetadata =
    | {
          /**
           * Native Zod represents trim/lowercase/uppercase as generic
           * overwrite checks whose callback semantics cannot be recovered by
           * introspection. Keep the exact transform explicitly for codegen.
           */
          kind: 'normalize';
          transform: StringTransformOptions;
      }
    | {
          /**
           * validateAs intentionally preserves the original parsed value, so it
           * requires a custom refinement boundary. Store the complete string
           * refinement because the validation schema itself is not reachable
           * from the resulting Zod schema tree.
           */
          kind: 'validateAs';
          refinement: StringRefinementOptions;
      }
    | {
          /**
           * Zod has no native array uniqueness check, so duplicate detection is
           * implemented with a custom refinement and described explicitly for
           * codegen.
           */
          kind: 'noDuplicates';
          refinement: ArrayRefinementOptions;
      };

const withGeneratorMetadata = <TSchema extends ZodType>(schema: TSchema, metadata: GeneratorMetadata): TSchema =>
    schema.meta({
        artRefinement: metadata,
    }) as TSchema;

/**
 * Apply a string transform with native Zod operations.
 *
 * This is intentionally used by `normalize`: native `.trim()`,
 * `.toLowerCase()`, and `.toUpperCase()` change the parsed output and remain
 * visible in the Zod schema structure for code generation.
 */
const applyNativeStringTransform = (schema: ZodString, transform?: StringTransformOptions): ZodString => {
    let result = schema;

    if (transform?.trim) {
        result = result.trim();
    }

    if (transform?.lowercase) {
        result = result.toLowerCase();
    }

    if (transform?.uppercase) {
        result = result.toUpperCase();
    }

    return result;
};

/**
 * Apply all structurally representable string rules with native Zod APIs.
 *
 * The transform runs first so length, regex, enum, and format validation see
 * the normalized representation.
 */
const applyNativeStringRules = (
    schema: ZodString,
    refinement: StringRefinementOptions,
    transform?: StringTransformOptions,
): ZodType => {
    let stringSchema = applyNativeStringTransform(schema, transform);

    if (refinement.minLength !== undefined) {
        stringSchema = stringSchema.min(refinement.minLength);
    }

    if (refinement.maxLength !== undefined) {
        stringSchema = stringSchema.max(refinement.maxLength);
    }

    if (refinement.regex !== undefined) {
        stringSchema = stringSchema.regex(refinement.regex);
    }

    let result: ZodType = stringSchema;

    /**
     * Use pipes rather than complete field overrides.
     * drizzle-zod applies refinement callbacks before nullable / optional
     * wrappers, so this preserves the column's generated nullability while
     * keeping the format schema visible to code generation.
     */
    if (refinement.format === 'email') {
        result = result.pipe(z.email());
    }

    if (refinement.format === 'url') {
        result = result.pipe(z.url());
    }

    /**
     * A Zod enum is structural and therefore preferable to an opaque
     * `.refine(value => values.includes(value))` callback.
     */
    if (refinement.enum !== undefined) {
        if (refinement.enum.length === 0) {
            throw new Error('String refinement enum must contain at least one value.');
        }

        result = result.pipe(z.enum(refinement.enum as LiteralStringTuple));
    }

    return result;
};

/**
 * `validateAs` cannot be represented purely as a normal Zod transform:
 * validation must see the transformed representation while parsed output must
 * remain the original string.
 *
 * We therefore build the validation side entirely from native Zod operations,
 * then bridge it to the original schema with one custom refinement. The custom
 * boundary is additionally annotated with generator metadata so codegen does
 * not have to reverse-engineer the closure.
 */
const applyValidateAsStringRules = (
    schema: ZodString,
    refinement: StringRefinementOptions,
    fieldName: string,
): ZodType => {
    const validationSchema = applyNativeStringRules(z.string(), refinement, refinement.validateAs);

    const result = schema.refine((value) => validationSchema.safeParse(value).success, {
        message: `${fieldName} failed validateAs validation`,
    });

    return withGeneratorMetadata(result, {
        kind: 'validateAs',
        refinement,
    });
};

/**
 * Runtime helper used only where the original value must be preserved but a
 * transformed representation is needed for custom logic such as duplicate
 * detection.
 */
const transformStringValue = (value: string, transform?: StringTransformOptions): string => {
    let result = value;

    if (transform?.trim) {
        result = result.trim();
    }

    if (transform?.lowercase) {
        result = result.toLowerCase();
    }

    if (transform?.uppercase) {
        result = result.toUpperCase();
    }

    return result;
};

const applyStringRules = (schema: ZodString, refinement: StringRefinementOptions, fieldName: string): ZodType => {
    if (refinement.validateAs) {
        return applyValidateAsStringRules(schema, refinement, fieldName);
    }

    const result = applyNativeStringRules(schema, refinement, refinement.normalize);

    /**
     * Keep normalize implemented with native Zod operations so it affects the
     * parsed output and exposes as much structure as Zod provides.
     *
     * Zod 4 currently serializes trim/lowercase/uppercase as generic
     * `overwrite` checks, however, so their exact meaning cannot be reliably
     * reconstructed from `_def` alone. Metadata records the original DSL
     * transform without replacing the native implementation.
     */
    if (refinement.normalize) {
        return withGeneratorMetadata(result, {
            kind: 'normalize',
            transform: refinement.normalize,
        });
    }

    return result;
};

const applyNumberRules = (schema: ZodNumber, refinement: NumberRefinementOptions): ZodNumber => {
    let result = schema;

    if (refinement.min !== undefined) {
        result = result.min(refinement.min);
    }

    if (refinement.max !== undefined) {
        result = result.max(refinement.max);
    }

    return result;
};

const getStringValidationTransform = (refinement: StringRefinementOptions): StringTransformOptions | undefined =>
    refinement.validateAs ?? refinement.normalize;

export const refinementEngine = <const TConfig extends RefinementConfig>(config: TConfig) => {
    /**
     * Runtime reference to the table used by refine.db(). refine.zod() uses it
     * to verify that every configured field exists in the same Drizzle table.
     */
    let currentTable: Record<string, AnyPgColumn> | undefined;

    /**
     * Generate PostgreSQL CHECK constraints.
     *
     * The DB helper layer currently understands trimming for string-based
     * checks. Lower/upper transformations remain application/Zod semantics
     * unless corresponding SQL helpers are added to dbChecks.
     */
    const db = <TTable extends RefinementTable<TConfig>>(table: TTable) => {
        currentTable = table as Record<string, AnyPgColumn>;

        const checks: ReturnType<typeof dbChecks.minLength>[] = [];

        for (const [fieldName, refinement] of Object.entries(config) as [ConfigKey<TConfig>, RefinementOption][]) {
            const column = table[fieldName];

            if (!column) {
                throw new Error(
                    `Refinement config contains "${fieldName}", but the Drizzle table does not contain this column.`,
                );
            }

            switch (refinement.type) {
                case 'string': {
                    const transform = getStringValidationTransform(refinement);
                    const trim = transform?.trim ?? false;

                    if (refinement.minLength !== undefined) {
                        checks.push(dbChecks.minLength(column, refinement.minLength, trim));
                    }

                    if (refinement.maxLength !== undefined) {
                        checks.push(dbChecks.maxLength(column, refinement.maxLength, trim));
                    }

                    if (refinement.enum !== undefined) {
                        checks.push(dbChecks.enumValues(column, refinement.enum, trim));
                    }

                    if (refinement.regex !== undefined) {
                        checks.push(dbChecks.regex(column, refinement.regex, trim));
                    }

                    /**
                     * email / url are intentionally application-level
                     * validations and are not emitted as DB CHECKs here.
                     */
                    break;
                }

                case 'number': {
                    if (refinement.min !== undefined) {
                        checks.push(dbChecks.minValue(column, refinement.min));
                    }

                    if (refinement.max !== undefined) {
                        checks.push(dbChecks.maxValue(column, refinement.max));
                    }

                    break;
                }

                case 'array': {
                    if (refinement.minItems !== undefined) {
                        checks.push(dbChecks.minItems(column, refinement.minItems));
                    }

                    if (refinement.maxItems !== undefined) {
                        checks.push(dbChecks.maxItems(column, refinement.maxItems));
                    }

                    /**
                     * PostgreSQL does not support subqueries in CHECK constraints,
                     * so array item validation (noDuplicates, itemMinLength, etc.) is
                     * handled entirely at the application layer with Zod validation.
                     * Database-level checks for array items are not generated.
                     */

                    break;
                }
            }
        }

        return checks;
    };

    /**
     * Generate drizzle-zod refinement configuration.
     *
     * Native Zod structure is deliberately preferred over custom `.refine()`
     * callbacks so schema code generation can inspect min/max, regex,
     * transforms, arrays, formats, and enums directly.
     */
    const zodRefinements = (): ZodRefinements<TConfig> => {
        if (!currentTable) {
            throw new Error('refine.zod() cannot be called before refine.db(table).');
        }

        const result: Record<string, ZodRefinement> = {};

        for (const [fieldName, refinement] of Object.entries(config) as [ConfigKey<TConfig>, RefinementOption][]) {
            if (!currentTable[fieldName]) {
                throw new Error(
                    `Refinement config contains "${fieldName}", but the current Drizzle table does not contain this column.`,
                );
            }

            switch (refinement.type) {
                case 'string': {
                    result[fieldName] = (schema: ZodString) => applyStringRules(schema, refinement, fieldName);

                    break;
                }

                case 'number': {
                    result[fieldName] = (schema: ZodNumber) => applyNumberRules(schema, refinement);

                    break;
                }

                case 'array': {
                    result[fieldName] = (schema: ZodArray) => {
                        let elementSchema = schema.element;

                        if (refinement.items) {
                            if (refinement.items.type === 'string') {
                                elementSchema = applyStringRules(
                                    schema.element as ZodString,
                                    refinement.items,
                                    `${fieldName}[]`,
                                );
                            } else {
                                elementSchema = applyNumberRules(schema.element as ZodNumber, refinement.items);
                            }
                        }

                        /**
                         * Rebuild the array with the refined element so
                         * item-level normalization actually changes each
                         * parsed item and remains visible in the schema
                         * tree. The old implementation refined the whole
                         * array and therefore could validate normalized
                         * values without normalizing output.
                         */
                        let refined: ZodType = z.array(elementSchema);

                        if (refinement.minItems !== undefined) {
                            refined = (refined as ZodArray).min(refinement.minItems);
                        }

                        if (refinement.maxItems !== undefined) {
                            refined = (refined as ZodArray).max(refinement.maxItems);
                        }

                        if (refinement.noDuplicates) {
                            const itemTransform =
                                refinement.items?.type === 'string'
                                    ? getStringValidationTransform(refinement.items)
                                    : undefined;

                            refined = refined.refine(
                                (values) => {
                                    const normalized = (values as unknown[]).map((value) => {
                                        if (typeof value === 'string') {
                                            return transformStringValue(value, itemTransform);
                                        }

                                        return value;
                                    });

                                    return new Set(normalized).size === normalized.length;
                                },
                                {
                                    message: `${fieldName} values must be unique`,
                                },
                            );

                            refined = withGeneratorMetadata(refined, {
                                kind: 'noDuplicates',
                                refinement,
                            });
                        }

                        return refined;
                    };

                    break;
                }
            }
        }

        return result as ZodRefinements<TConfig>;
    };

    return {
        refine: {
            db,
            zod: zodRefinements,
        },
    };
};
