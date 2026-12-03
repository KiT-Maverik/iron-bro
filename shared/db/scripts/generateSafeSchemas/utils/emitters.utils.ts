import { countTransforms, emitRegExp, indent, propertyKey } from './formatting.utils';
import { getCheckDefinition, getChecks, isObject } from './introspection.utils';
import { applyNormalize, emitValidateAsPredicate } from './string.utils';
import type { EmitSchema, SchemaMetadata, UnknownRecord } from './types';

/**
 * STRICT VALIDATION STRATEGY
 *
 * All generated object schemas use .strict() mode which ensures that:
 * - Extra fields in incoming data are rejected (not silently stripped)
 * - This applies to base schemas (Insert/Select) and derived schemas (Request/Response)
 * - Strict mode is properly inherited through .omit() and .extend() operations
 *
 * BENEFITS:
 * - Contract Testing: Detects when API responses include unexpected fields
 * - Security: Identifies potential attacks with extra fields in payloads
 * - Debugging: Clear validation errors when API structure changes
 * - Explicit Logging: Backend validator catches failures and logs them
 *
 * EXAMPLES:
 * - Art_Insert_Schema.strict() validates request payloads
 * - Art_Select_Schema.strict() validates database results
 * - Art_Request_Schema (built via .omit/.extend) maintains strict validation
 * - Art_Response_Schema (built via .omit/.extend) maintains strict validation
 */

export const emitStringSchema = (
    schema: unknown,
    definition: UnknownRecord,
    metadata: SchemaMetadata | undefined,
): string => {
    const artRefinement = metadata?.artRefinement;

    if (artRefinement?.kind === 'validateAs') {
        const checks = getChecks(definition);

        const customChecks = checks.filter((check) => {
            const checkDefinition = getCheckDefinition(check);

            return checkDefinition.type === 'custom' || checkDefinition.check === 'custom';
        });

        if (customChecks.length !== 1 || checks.length !== 1) {
            throw new Error('validateAs must compile to exactly one custom Zod check.');
        }

        return `z.string().refine(${emitValidateAsPredicate(artRefinement.refinement)}, { message: 'Invalid value' })`;
    }

    let expression: string;
    const checks = getChecks(definition);
    const embeddedFormat = checks
        .map(getCheckDefinition)
        .find(
            (check) =>
                (check.check ?? check.type) === 'string_format' &&
                ['email', 'url', 'uuid'].includes(String(check.format)),
        )?.format;
    const format = definition.format ?? embeddedFormat;

    if (format === 'uuid') {
        expression = 'z.uuid()';
    } else if (format === 'email') {
        expression = 'z.email()';
    } else if (format === 'url') {
        expression = 'z.url()';
    } else {
        expression = 'z.string()';
    }

    const normalize = artRefinement?.kind === 'normalize' ? artRefinement.transform : undefined;

    if (normalize) {
        expression = applyNormalize(expression, normalize);
    }

    let overwriteCount = 0;

    for (const check of checks) {
        const checkDefinition = getCheckDefinition(check);

        const checkType = checkDefinition.check ?? checkDefinition.type;

        if (checkType === 'overwrite') {
            overwriteCount += 1;
            continue;
        }

        if (checkType === 'min_length') {
            expression += `.min(${String(checkDefinition.minimum)})`;
            continue;
        }

        if (checkType === 'max_length') {
            expression += `.max(${String(checkDefinition.maximum)})`;
            continue;
        }

        if (
            checkType === 'string_format' &&
            checkDefinition.format === 'regex' &&
            checkDefinition.pattern instanceof RegExp
        ) {
            expression += `.regex(${emitRegExp(checkDefinition.pattern)})`;
            continue;
        }

        if (checkType === 'string_format' && ['email', 'url', 'uuid'].includes(String(checkDefinition.format))) {
            if (checkDefinition.format !== format) {
                throw new Error('Conflicting string formats.');
            }
            continue;
        }

        if (checkType === 'custom') {
            throw new Error('Unsupported custom string refinement without validateAs metadata.');
        }

        throw new Error(`Unsupported string check: ${String(checkType)}`);
    }

    if (overwriteCount > 0) {
        if (!normalize) {
            throw new Error('Found Zod overwrite check without normalize metadata.');
        }

        const expected = countTransforms(normalize);

        if (overwriteCount !== expected) {
            throw new Error(
                `normalize metadata describes ${expected} transform(s), but Zod contains ${overwriteCount} overwrite check(s).`,
            );
        }
    }

    return expression;
};

export const emitNumberSchema = (definition: UnknownRecord): string => {
    let expression = 'z.number()';

    for (const check of getChecks(definition)) {
        const checkDefinition = getCheckDefinition(check);

        const checkType = checkDefinition.check ?? checkDefinition.type;

        if (checkType === 'greater_than') {
            const value = checkDefinition.value;

            const inclusive = checkDefinition.inclusive;

            expression += inclusive ? `.min(${String(value)})` : `.gt(${String(value)})`;

            continue;
        }

        if (checkType === 'less_than') {
            const value = checkDefinition.value;

            const inclusive = checkDefinition.inclusive;

            expression += inclusive ? `.max(${String(value)})` : `.lt(${String(value)})`;

            continue;
        }

        if (checkType === 'number_format') {
            const format = checkDefinition.format;

            if (format === 'safeint' || format === 'int') {
                expression += '.int()';
                continue;
            }
        }

        throw new Error(`Unsupported number check: ${String(checkType)}`);
    }

    return expression;
};

export const emitArraySchema = (
    definition: UnknownRecord,
    metadata: SchemaMetadata | undefined,
    emitSchema: EmitSchema,
): string => {
    const element = definition.element;

    if (!element) {
        throw new Error('Zod array does not contain an element schema.');
    }

    let expression = `z.array(${emitSchema(element)})`;

    const artRefinement = metadata?.artRefinement;

    let customCheckCount = 0;

    for (const check of getChecks(definition)) {
        const checkDefinition = getCheckDefinition(check);

        const checkType = checkDefinition.check ?? checkDefinition.type;

        if (checkType === 'min_length') {
            expression += `.min(${String(checkDefinition.minimum)})`;
            continue;
        }

        if (checkType === 'max_length') {
            expression += `.max(${String(checkDefinition.maximum)})`;
            continue;
        }

        if (checkType === 'custom') {
            customCheckCount += 1;
            continue;
        }

        throw new Error(`Unsupported array check: ${String(checkType)}`);
    }

    if (artRefinement?.kind === 'noDuplicates') {
        if (customCheckCount !== 1) {
            throw new Error(
                `noDuplicates metadata requires exactly one custom array check; found ${customCheckCount}.`,
            );
        }

        expression +=
            `.refine((value) => new Set(value).size === value.length, ` + `{ message: 'Array items must be unique' })`;
    } else if (customCheckCount > 0) {
        throw new Error('Found custom array refinement without noDuplicates metadata.');
    }

    return expression;
};

export const emitEnumSchema = (definition: UnknownRecord): string => {
    if (!isObject(definition.entries)) {
        throw new Error('Zod enum does not contain entries.');
    }

    const values = Object.values(definition.entries);

    if (values.length === 0 || !values.every((value) => typeof value === 'string')) {
        throw new Error('Only non-empty string enums are supported.');
    }

    return `z.enum(${JSON.stringify(values)} as const)`;
};

export const emitObjectSchema = (definition: UnknownRecord, emitSchema: EmitSchema): string => {
    const rawShape = typeof definition.shape === 'function' ? definition.shape() : definition.shape;

    if (!isObject(rawShape)) {
        throw new Error('Zod object does not contain a valid shape.');
    }

    const fields = Object.entries(rawShape).map(([key, value]) => `${propertyKey(key)}: ${emitSchema(value)}`);

    if (fields.length === 0) {
        return 'z.object({}).strict()';
    }

    return `z.object({\n${indent(fields.join(',\n'), 4)}\n}).strict()`;
};

export const emitUnionSchema = (definition: UnknownRecord, emitSchema: EmitSchema): string => {
    if (!Array.isArray(definition.options) || definition.options.length < 2) {
        throw new Error('Zod union must contain at least two options.');
    }

    const options = definition.options.map((option) => emitSchema(option));

    return `z.union([\n${indent(options.join(',\n'), 4)}\n])`;
};

export const emitRecordSchema = (definition: UnknownRecord, emitSchema: EmitSchema): string => {
    if (!definition.keyType || !definition.valueType) {
        throw new Error('Zod record is missing key/value schemas.');
    }

    return `z.record(${emitSchema(definition.keyType)}, ${emitSchema(definition.valueType)})`;
};

export const emitPipeSchema = (
    definition: UnknownRecord,
    metadata: SchemaMetadata | undefined,
    emitSchema: EmitSchema,
): string => {
    if (!definition.in || !definition.out) {
        throw new Error('Zod pipe is missing input/output schemas.');
    }

    const artRefinement = metadata?.artRefinement;

    if (artRefinement?.kind === 'noDuplicates') {
        throw new Error('noDuplicates metadata is not valid on a pipe schema.');
    }

    const inputExpression = emitSchema(
        definition.in,
        artRefinement
            ? {
                  artRefinement,
              }
            : undefined,
    );

    const outputExpression = emitSchema(definition.out);

    return `${inputExpression}.pipe(${outputExpression})`;
};
