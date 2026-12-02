import {
    emitArraySchema,
    emitEnumSchema,
    emitNumberSchema,
    emitObjectSchema,
    emitPipeSchema,
    emitRecordSchema,
    emitStringSchema,
    emitUnionSchema,
} from './emitters.utils';
import { getSchemaDefinition, getSchemaMetadata } from './introspection.utils';
import type { SchemaMetadata } from './types';

export const emitSchema = (schema: unknown, metadataOverride?: SchemaMetadata): string => {
    const definition = getSchemaDefinition(schema);

    const metadata = metadataOverride ?? getSchemaMetadata(schema);

    const type = definition.type;

    switch (type) {
        case 'object':
            return emitObjectSchema(definition, emitSchema);

        case 'string':
            return emitStringSchema(schema, definition, metadata);

        case 'number':
            return emitNumberSchema(definition);

        case 'boolean':
            return 'z.boolean()';

        case 'date':
            return 'z.date()';

        case 'null':
            return 'z.null()';

        case 'any':
            return 'z.any()';

        case 'unknown':
            return 'z.unknown()';

        case 'never':
            return 'z.never()';

        case 'enum':
            return emitEnumSchema(definition);

        case 'literal': {
            const values = definition.values;
            if (!Array.isArray(values) || values.length !== 1 || typeof values[0] !== 'string') {
                throw new Error('Only single string Zod literals can be generated.');
            }
            return `z.literal(${JSON.stringify(values[0])})`;
        }

        case 'array':
            return emitArraySchema(definition, metadata, emitSchema);

        case 'union':
            return emitUnionSchema(definition, emitSchema);

        case 'record':
            return emitRecordSchema(definition, emitSchema);

        case 'optional':
            if (!definition.innerType) {
                throw new Error('Zod optional is missing innerType.');
            }

            return `${emitSchema(definition.innerType)}.optional()`;

        case 'nullable':
            if (!definition.innerType) {
                throw new Error('Zod nullable is missing innerType.');
            }

            return `${emitSchema(definition.innerType)}.nullable()`;

        case 'pipe':
            return emitPipeSchema(definition, metadata, emitSchema);

        default:
            throw new Error(`Unsupported Zod schema type: ${String(type)}`);
    }
};
