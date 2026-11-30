import { z } from 'zod';

export interface SummarizeSchemasInput {
    name: string;
    schema: z.ZodTypeAny;
    description?: string;
}

export interface SchemaNodeSummary {
    type: string;
    description?: string;
    validators: string[];
    fields?: SchemaFieldSummary[];
    items?: SchemaNodeSummary;
    options?: SchemaNodeSummary[];
    key?: SchemaNodeSummary;
    value?: SchemaNodeSummary;
    left?: SchemaNodeSummary;
    right?: SchemaNodeSummary;
    circularReference?: boolean;
}

export interface SchemaFieldSummary extends SchemaNodeSummary {
    name: string;
}

export interface SchemaSummary extends SchemaNodeSummary {
    name: string;
}

type ZodDef = {
    type?: string;
    checks?: unknown[];
    innerType?: z.ZodTypeAny;
    element?: z.ZodTypeAny;
    items?: z.ZodTypeAny[];
    left?: z.ZodTypeAny;
    right?: z.ZodTypeAny;
    options?: unknown;
    keyType?: z.ZodTypeAny;
    keySchema?: z.ZodTypeAny;
    valueType?: z.ZodTypeAny;
    valueSchema?: z.ZodTypeAny;
    defaultValue?: unknown;
    catchValue?: unknown;
    value?: unknown;
    values?: unknown[];
    entries?: Record<string, unknown>;
};

const WRAPPER_VALIDATOR_BY_KIND: Record<string, string> = {
    catch: 'catch',
    default: 'default',
    lazy: 'lazy',
    nonoptional: 'required',
    nullable: 'nullable',
    optional: 'optional',
    readonly: 'readonly',
};

const getDefinition = (schema: z.ZodTypeAny): ZodDef => (schema as unknown as { _def?: ZodDef })._def ?? {};

const formatArgument = (value: unknown): string => {
    if (typeof value === 'string') {
        return JSON.stringify(value);
    }

    if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
        return String(value);
    }

    if (value === undefined) {
        return 'undefined';
    }

    if (Array.isArray(value)) {
        return `[${value.map(formatArgument).join(', ')}]`;
    }

    if (typeof value === 'function') {
        return '[Function]';
    }

    try {
        return JSON.stringify(value);
    } catch {
        return '[Unknown]';
    }
};

const formatMethodCall = (name: string, args: unknown[] = []): string => {
    if (args.length === 0) {
        return name;
    }

    return `${name}(${args.map(formatArgument).join(', ')})`;
};

const getSchemaKind = (schema: z.ZodTypeAny): string => {
    const definition = getDefinition(schema);
    if (definition.type) {
        return definition.type;
    }

    return schema.constructor.name.replace(/^Zod/, '').toLowerCase();
};

const resolveValue = (value: unknown): unknown => {
    if (typeof value === 'function') {
        return (value as () => unknown)();
    }

    return value;
};

const unwrapSchema = (schema: z.ZodTypeAny, validators: string[]): z.ZodTypeAny => {
    let currentSchema = schema;

    while (true) {
        const definition = getDefinition(currentSchema);
        const kind = definition.type;

        if (!kind) {
            return currentSchema;
        }

        const wrapperName = WRAPPER_VALIDATOR_BY_KIND[kind];
        if (!wrapperName) {
            return currentSchema;
        }

        if (kind === 'default') {
            validators.push(formatMethodCall(wrapperName, [resolveValue(definition.defaultValue)]));
        } else if (kind === 'catch') {
            validators.push(formatMethodCall(wrapperName, [resolveValue(definition.catchValue)]));
        } else {
            validators.push(formatMethodCall(wrapperName));
        }

        if (kind === 'lazy' && currentSchema instanceof z.ZodLazy) {
            currentSchema = currentSchema.unwrap() as z.ZodTypeAny;
            continue;
        }

        const innerType = definition.innerType;
        if (!innerType) {
            return currentSchema;
        }

        currentSchema = innerType;
    }
};

const mapCheckToValidator = (checkDefinition: Record<string, unknown>): string | null => {
    const check = String(checkDefinition.check ?? '');

    switch (check) {
        case 'min_length':
            return formatMethodCall('min', [checkDefinition.minimum]);
        case 'max_length':
            return formatMethodCall('max', [checkDefinition.maximum]);
        case 'length_equals':
            return formatMethodCall('length', [checkDefinition.length]);
        case 'greater_than':
            return formatMethodCall(checkDefinition.inclusive ? 'gte' : 'gt', [checkDefinition.value]);
        case 'less_than':
            return formatMethodCall(checkDefinition.inclusive ? 'lte' : 'lt', [checkDefinition.value]);
        case 'multiple_of':
            return formatMethodCall('multipleOf', [checkDefinition.value]);
        case 'string_format': {
            const format = checkDefinition.format;
            if (typeof format === 'string' && format.length > 0) {
                return formatMethodCall(format);
            }
            return formatMethodCall('stringFormat');
        }
        case 'number_format': {
            if (checkDefinition.format === 'safeint') {
                return formatMethodCall('int');
            }
            if (typeof checkDefinition.format === 'string') {
                return formatMethodCall('numberFormat', [checkDefinition.format]);
            }
            return formatMethodCall('numberFormat');
        }
        case 'size_equals':
            return formatMethodCall('size', [checkDefinition.size]);
        case 'min_size':
            return formatMethodCall('minSize', [checkDefinition.minimum]);
        case 'max_size':
            return formatMethodCall('maxSize', [checkDefinition.maximum]);
        default:
            break;
    }

    if (!check) {
        return null;
    }

    const args = Object.entries(checkDefinition)
        .filter(([key]) => key !== 'check')
        .map(([, value]) => value);

    return formatMethodCall(check, args);
};

const extractValidators = (schema: z.ZodTypeAny): string[] => {
    const definition = getDefinition(schema);
    const checks = definition.checks ?? [];
    const validators: string[] = [];

    for (const check of checks) {
        const candidate = (check as { _zod?: { def?: Record<string, unknown> }; def?: Record<string, unknown> }) ?? {};
        const checkDefinition = candidate._zod?.def ?? candidate.def;

        if (!checkDefinition) {
            continue;
        }

        const validator = mapCheckToValidator(checkDefinition);
        if (validator) {
            validators.push(validator);
        }
    }

    if (definition.type === 'enum') {
        const values = definition.values ?? Object.keys(definition.entries ?? {});
        validators.push(formatMethodCall('enum', [values]));
    }

    if (definition.type === 'literal') {
        validators.push(formatMethodCall('literal', [definition.value]));
    }

    return Array.from(new Set(validators));
};

const getObjectShape = (schema: z.ZodTypeAny): Record<string, z.ZodTypeAny> | null => {
    if (!(schema instanceof z.ZodObject)) {
        return null;
    }

    const rawShape = schema.shape as unknown;
    if (typeof rawShape === 'function') {
        return (rawShape as () => Record<string, z.ZodTypeAny>)();
    }

    if (rawShape && typeof rawShape === 'object') {
        return rawShape as Record<string, z.ZodTypeAny>;
    }

    return null;
};

const toOptionList = (value: unknown): z.ZodTypeAny[] => {
    if (Array.isArray(value)) {
        return value as z.ZodTypeAny[];
    }

    if (value instanceof Map) {
        return Array.from(value.values()) as z.ZodTypeAny[];
    }

    return [];
};

const summarizeNode = (schema: z.ZodTypeAny, seen: WeakSet<object>): SchemaNodeSummary => {
    if (seen.has(schema)) {
        return {
            type: getSchemaKind(schema),
            validators: [],
            circularReference: true,
        };
    }

    seen.add(schema);

    const wrapperValidators: string[] = [];
    const resolvedSchema = unwrapSchema(schema, wrapperValidators);
    const definition = getDefinition(resolvedSchema);

    const summary: SchemaNodeSummary = {
        type: getSchemaKind(resolvedSchema),
        description: resolvedSchema.description,
        validators: [...wrapperValidators, ...extractValidators(resolvedSchema)],
    };

    const objectShape = getObjectShape(resolvedSchema);
    if (objectShape) {
        summary.fields = Object.entries(objectShape).map(([fieldName, fieldSchema]) => ({
            name: fieldName,
            ...summarizeNode(fieldSchema, seen),
        }));
    }

    if (resolvedSchema instanceof z.ZodArray) {
        summary.items = summarizeNode(resolvedSchema.element as z.ZodTypeAny, seen);
    }

    if (resolvedSchema instanceof z.ZodRecord) {
        const keySchema = definition.keyType ?? definition.keySchema;
        const valueSchema = definition.valueType ?? definition.valueSchema;

        if (keySchema) {
            summary.key = summarizeNode(keySchema, seen);
        }
        if (valueSchema) {
            summary.value = summarizeNode(valueSchema, seen);
        }
    }

    if (resolvedSchema instanceof z.ZodUnion || resolvedSchema instanceof z.ZodDiscriminatedUnion) {
        const options = toOptionList(definition.options);
        summary.options = options.map((option) => summarizeNode(option, seen));
    }

    if (resolvedSchema instanceof z.ZodTuple) {
        summary.options = (definition.items ?? []).map((item) => summarizeNode(item, seen));
    }

    if (resolvedSchema instanceof z.ZodIntersection) {
        if (definition.left) {
            summary.left = summarizeNode(definition.left, seen);
        }
        if (definition.right) {
            summary.right = summarizeNode(definition.right, seen);
        }
    }

    seen.delete(schema);
    return summary;
};

export const summarizeSchemas = (schemas: SummarizeSchemasInput[]): SchemaSummary[] => {
    return schemas.map(({ name, schema, description }) => {
        const schemaSummary = summarizeNode(schema, new WeakSet<object>());

        return {
            name,
            ...schemaSummary,
            description: description ?? schemaSummary.description,
        };
    });
};
