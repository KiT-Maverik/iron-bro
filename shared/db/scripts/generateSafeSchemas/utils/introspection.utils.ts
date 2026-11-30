import type { SchemaMetadata, UnknownRecord } from './types';

export const isObject = (value: unknown): value is UnknownRecord => typeof value === 'object' && value !== null;

export const getSchemaDefinition = (schema: unknown): UnknownRecord => {
    if (!isObject(schema)) {
        throw new Error('Expected a Zod schema object.');
    }

    const definition = schema._def ?? schema.def;

    if (!isObject(definition)) {
        throw new Error('Unable to read Zod schema definition.');
    }

    return definition;
};

export const getSchemaMetadata = (schema: unknown): SchemaMetadata | undefined => {
    if (!isObject(schema)) {
        return undefined;
    }

    const meta = schema.meta;

    if (typeof meta !== 'function') {
        return undefined;
    }

    try {
        const value = meta.call(schema);

        return isObject(value) ? (value as SchemaMetadata) : undefined;
    } catch {
        return undefined;
    }
};

export const getCheckDefinition = (check: unknown): UnknownRecord => {
    if (!isObject(check)) {
        throw new Error('Expected a Zod check object.');
    }

    if (isObject(check._zod) && isObject(check._zod.def)) {
        return check._zod.def;
    }

    const definition = check._def ?? check.def;

    if (isObject(definition)) {
        return definition;
    }

    throw new Error('Unable to read Zod check definition.');
};

export const getChecks = (definition: UnknownRecord): unknown[] =>
    Array.isArray(definition.checks) ? definition.checks : [];

export const getDateFieldsInObjectSchema = (schema: unknown): string[] => {
    const definition = getSchemaDefinition(schema);

    if (definition.type !== 'object') {
        return [];
    }

    const rawShape = typeof definition.shape === 'function' ? definition.shape() : definition.shape;

    if (!isObject(rawShape)) {
        return [];
    }

    const dateFields: string[] = [];

    const isDateType = (fieldDef: UnknownRecord): boolean => {
        if (fieldDef.type === 'date') {
            return true;
        }
        // Unwrap optional/nullable and check inner type recursively
        if ((fieldDef.type === 'optional' || fieldDef.type === 'nullable') && isObject(fieldDef.innerType)) {
            const innerDef = getSchemaDefinition(fieldDef.innerType);
            return isDateType(innerDef);
        }
        return false;
    };

    for (const [fieldName, fieldSchema] of Object.entries(rawShape)) {
        const fieldDef = getSchemaDefinition(fieldSchema);

        if (isDateType(fieldDef)) {
            dateFields.push(fieldName);
        }
    }

    return dateFields;
};

export type DateFieldModifiers = {
    nullable: boolean;
    optional: boolean;
};

export const getDateFieldModifiers = (schema: unknown, fieldName: string): DateFieldModifiers | null => {
    try {
        const definition = getSchemaDefinition(schema);

        if (definition.type !== 'object') {
            return null;
        }

        const rawShape = typeof definition.shape === 'function' ? definition.shape() : definition.shape;

        if (!isObject(rawShape) || !(fieldName in rawShape)) {
            return null;
        }

        const fieldSchema = rawShape[fieldName];

        const getModifiers = (fieldDef: UnknownRecord, currentModifiers: DateFieldModifiers): DateFieldModifiers => {
            if (fieldDef.type === 'date') {
                return currentModifiers;
            }

            if (fieldDef.type === 'nullable' && isObject(fieldDef.innerType)) {
                return getModifiers(getSchemaDefinition(fieldDef.innerType), {
                    ...currentModifiers,
                    nullable: true,
                });
            }

            if (fieldDef.type === 'optional' && isObject(fieldDef.innerType)) {
                return getModifiers(getSchemaDefinition(fieldDef.innerType), {
                    ...currentModifiers,
                    optional: true,
                });
            }

            return currentModifiers;
        };

        const fieldDef = getSchemaDefinition(fieldSchema);
        return getModifiers(fieldDef, { nullable: false, optional: false });
    } catch {
        return null;
    }
};

export const getAllDateFieldModifiers = (schema: unknown): Record<string, DateFieldModifiers> => {
    const dateFields = getDateFieldsInObjectSchema(schema);
    const result: Record<string, DateFieldModifiers> = {};

    for (const fieldName of dateFields) {
        const modifiers = getDateFieldModifiers(schema, fieldName);
        if (modifiers) {
            result[fieldName] = modifiers;
        }
    }

    return result;
};
