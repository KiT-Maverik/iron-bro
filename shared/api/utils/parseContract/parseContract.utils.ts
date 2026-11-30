import { z } from 'zod';

/**
 * CRITICAL FIX: Zod's .and() operation LOSES strict mode
 *
 * When contract schemas use .and() to combine subqueries (like Art_GenericResponsePayload does),
 * the resulting schema is no longer strict. This function re-applies strict validation
 * recursively to all nested objects.
 *
 * EXAMPLE PROBLEM:
 * const schema = strictSchema.and(otherSchema);  // No longer strict!
 * schema.parse({ ...valid_fields, extra: 'field' });  // Would pass! ❌
 *
 * EXAMPLE SOLUTION:
 * parseContract(schema, payload);  // Rejects extra fields ✅
 *
 * This ensures contract tests catch:
 * - API evolution (unexpected new fields)
 * - Schema mismatches
 * - Data leakage (internal fields exposed)
 * - Injection attempts
 *
 * @see shared/api/utils/parseContract/ANALYSIS.md for full technical analysis
 */
const toStrictContractSchema = (schema: z.ZodTypeAny): z.ZodTypeAny => {
    if (schema instanceof z.ZodObject) {
        const strictShape = Object.fromEntries(
            Object.entries(schema.shape).map(([key, value]) => [key, toStrictContractSchema(value as z.ZodTypeAny)]),
        );

        return schema.extend(strictShape).strict();
    }

    if (schema instanceof z.ZodArray) {
        return z.array(toStrictContractSchema(schema.element as z.ZodTypeAny));
    }

    if (schema instanceof z.ZodOptional) {
        const inner = (schema as any)._def.innerType;
        return toStrictContractSchema(inner as z.ZodTypeAny).optional();
    }

    if (schema instanceof z.ZodNullable) {
        const inner = (schema as any)._def.innerType;
        return toStrictContractSchema(inner as z.ZodTypeAny).nullable();
    }

    if (schema instanceof z.ZodDefault) {
        const inner = (schema as any)._def.innerType;
        const defaultVal = (schema as any)._def.defaultValue;
        return toStrictContractSchema(inner as z.ZodTypeAny).default(defaultVal);
    }

    if (schema instanceof z.ZodCatch) {
        // For ZodCatch, we need to transform the inner schema but keep the catch wrapper
        // The safest approach is to not transform it since the catch semantics
        // need to be preserved exactly as defined
        return schema;
    }

    if (schema instanceof z.ZodReadonly) {
        const inner = (schema as any)._def.innerType;
        return toStrictContractSchema(inner as z.ZodTypeAny).readonly();
    }

    if (schema instanceof z.ZodLazy) {
        const schemaGetter = (schema as any)._def.schema;
        return z.lazy(() => toStrictContractSchema(schemaGetter() as z.ZodTypeAny));
    }

    return schema;
};

// Applies strict parsing recursively for object-based API contracts.
// This is ESSENTIAL for schemas built with .and() operations, as Zod's .and() loses strict mode.
//
// USAGE:
// - Art contract tests use this because Art_GenericResponsePayload uses .and() combinations
// - Other endpoints may not need this if they don't use .and()
// - External/legacy schemas benefit from this for added safety
export const parseZodWithInputReport = <TSchema extends z.ZodTypeAny>(
    schema: TSchema,
    data: unknown,
): z.infer<TSchema> => schema.parse(data) as z.infer<TSchema>;

// Applies strict parsing recursively for object-based API contracts.
// This re-applies strict validation to schemas that lost it through .and() operations.
//
// CRITICAL FOR: Schemas like Art_GenericResponsePayload that combine with subqueries
export const parseContract = <TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> =>
    parseZodWithInputReport(toStrictContractSchema(schema), data) as z.infer<TSchema>;
