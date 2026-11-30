import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { emitSchema } from './emitSchema.utils';
import { expandTableSchemaSource, isTableSchemaSource } from './fromTable';
import { getDateFieldsInObjectSchema, getAllDateFieldModifiers } from './introspection.utils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const outputDir = path.join(__dirname, '../../../src/schemas/generated');

const entitySchemaSuffixPattern = /^(?<entityName>.+)_(Insert|Select)_Schema$/;

export const isGeneratedEntitySchemaFile = (fileName: string) => fileName.endsWith('.schema.ts');

export const resolveOutputFilePath = (fileName: string) => path.join(outputDir, fileName);

export const getSchemaEntries = (schemas: Record<string, unknown>) =>
    Object.entries(schemas)
        .flatMap(([exportName, schema]) => {
            if (exportName.endsWith('_Schema')) {
                return [[exportName, schema] satisfies [string, unknown]];
            }

            if (isTableSchemaSource(schema)) {
                return expandTableSchemaSource(schema);
            }

            return [];
        })
        .sort(([left], [right]) => left.localeCompare(right));

const getEntityName = (exportName: string) => {
    const match = exportName.match(entitySchemaSuffixPattern);

    const entityName = match?.groups?.entityName;

    if (!entityName) {
        throw new Error(`Unable to derive entity name from schema export ${exportName}.`);
    }

    return entityName;
};

const toEntitySchemaFileName = (entityName: string) => `${entityName[0].toLowerCase()}${entityName.slice(1)}.schema.ts`;

type SchemaExport = {
    code: string;
    satisfyType?: string; // e.g., "DatabaseAsNetworkPayload<Art>"
};

const buildGeneratedSchemaExport = (exportName: string, schema: unknown): SchemaExport => {
    try {
        return { code: `export const ${exportName} = ${emitSchema(schema)};` };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        throw new Error(`Failed to generate ${exportName}: ${message}`, {
            cause: error,
        });
    }
};

const buildRequestSchemaExport = (
    insertExportName: string,
    selectExportName: string,
    insertDateFields: string[],
    selectDateFields: string[],
    insertSchema: unknown,
): SchemaExport => {
    // Use union of date fields from both Insert and Select to ensure consistency
    const allDateFields = Array.from(new Set([...insertDateFields, ...selectDateFields]));

    // Note: The .omit().extend() operations on strict schemas preserve strict validation.
    // This ensures Request schemas reject extra fields, which is critical for:
    // - Detecting unexpected API evolution
    // - Identifying potential security attacks with extra payload fields
    // - Explicit validation failure logging in the backend validator

    if (allDateFields.length === 0) {
        const requestName = insertExportName.replace('_Insert_', '_Request_');
        return { code: `export const ${requestName} = ${insertExportName};` };
    }

    const requestName = insertExportName.replace('_Insert_', '_Request_');
    const omitFields = allDateFields.map((field) => `${field}: true`).join(', ');

    // Get modifiers for each date field
    const modifiers = getAllDateFieldModifiers(insertSchema);

    const extendFields = allDateFields
        .map((field) => {
            const mod = modifiers[field];
            let expr = 'z.iso.datetime({offset: true})';
            if (mod?.nullable) {
                expr += '.nullable()';
            }
            if (mod?.optional) {
                expr += '.optional()';
            }
            return `${field}: ${expr}`;
        })
        .join(',\n    ');

    // Extract type name from insertExportName (e.g., "Art_Insert_Schema" -> "Art_Insert")
    const insertTypeName = insertExportName.replace('_Schema', '');

    return {
        code: `export const ${requestName} = ${insertExportName}
    .omit({ ${omitFields} })
    .extend({
        ${extendFields},
    }) // @satisfies<DatabaseAsNetworkPayload<${insertTypeName}>>
    ;`,
        satisfyType: `DatabaseAsNetworkPayload<${insertTypeName}>`,
    };
};

const buildResponseSchemaExport = (
    selectExportName: string,
    dateFields: string[],
    selectSchema: unknown,
): SchemaExport => {
    // Note: The .omit().extend() operations on strict schemas preserve strict validation.
    // This ensures Response schemas reject extra fields, which is critical for:
    // - Contract testing: detect when API adds unexpected fields
    // - Security: identify potential injection or data leakage attempts
    // - Debugging: clear validation errors when schema structure changes
    if (dateFields.length === 0) {
        const responseName = selectExportName.replace('_Select_', '_Response_');
        return { code: `export const ${responseName} = ${selectExportName};` };
    }

    const responseName = selectExportName.replace('_Select_', '_Response_');
    const omitFields = dateFields.map((field) => `${field}: true`).join(', ');

    // Get modifiers for each date field
    const modifiers = getAllDateFieldModifiers(selectSchema);

    const extendFields = dateFields
        .map((field) => {
            const mod = modifiers[field];
            let expr = 'z.iso.datetime({offset: true})';
            if (mod?.nullable) {
                expr += '.nullable()';
            }
            if (mod?.optional) {
                expr += '.optional()';
            }
            return `${field}: ${expr}`;
        })
        .join(',\n    ');

    // Extract type name from selectExportName (e.g., "Art_Select_Schema" -> "Art_Select")
    const selectTypeName = selectExportName.replace('_Schema', '');

    return {
        code: `export const ${responseName} = ${selectExportName}
    .omit({ ${omitFields} })
    .extend({
        ${extendFields},
    }) // @satisfies<DatabaseAsNetworkPayload<${selectTypeName}>>
    ;`,
        satisfyType: `DatabaseAsNetworkPayload<${selectTypeName}>`,
    };
};

export type GeneratedEntitySchemaFile = {
    fileName: string;
    content: string;
    satisfyTypes?: Record<string, string>; // Maps schema names to their satisfies types
};

// List of entities that have incorrect Drizzle type inference
// and should not have satisfies clauses generated
const entitiesWithoutSatisfies = new Set<string>();

export const buildGeneratedEntitySchemaFiles = (
    schemaEntries: Array<[string, unknown]>,
): GeneratedEntitySchemaFile[] => {
    const entitySchemas = new Map<string, SchemaExport[]>();
    const selectSchemas = new Map<string, unknown>();
    const insertSchemas = new Map<string, unknown>();
    const selectDateFields = new Map<string, string[]>();
    const insertDateFields = new Map<string, string[]>();
    const entitiesWithNetworkLayer = new Set<string>();
    const satisfyTypesPerEntity = new Map<string, Record<string, string>>();

    for (const [exportName, schema] of schemaEntries) {
        const entityName = getEntityName(exportName);
        const exportObj = buildGeneratedSchemaExport(exportName, schema);

        const exports = entitySchemas.get(entityName) ?? [];
        exports.push(exportObj);
        entitySchemas.set(entityName, exports);

        // Store Select and Insert schemas for later Response/Request generation
        if (exportName.includes('_Select_')) {
            selectSchemas.set(exportName, schema);
        } else if (exportName.includes('_Insert_')) {
            insertSchemas.set(exportName, schema);
        }
    }

    // Pre-calculate date fields for all schemas
    for (const [selectExportName, schema] of selectSchemas.entries()) {
        const dateFields = getDateFieldsInObjectSchema(schema);
        selectDateFields.set(selectExportName, dateFields);
    }
    for (const [insertExportName, schema] of insertSchemas.entries()) {
        const dateFields = getDateFieldsInObjectSchema(schema);
        insertDateFields.set(insertExportName, dateFields);
    }

    // Generate Response schemas for each Select schema
    for (const [selectExportName, schema] of selectSchemas.entries()) {
        const entityName = getEntityName(selectExportName);
        const dateFields = selectDateFields.get(selectExportName) ?? [];

        if (dateFields.length > 0) {
            const responseObj = buildResponseSchemaExport(selectExportName, dateFields, schema);
            const exports = entitySchemas.get(entityName) ?? [];
            exports.push(responseObj);
            entitySchemas.set(entityName, exports);
            entitiesWithNetworkLayer.add(entityName);

            // Store satisfy type only if entity doesn't have type inference issues
            if (responseObj.satisfyType && !entitiesWithoutSatisfies.has(entityName)) {
                const responseName = selectExportName.replace('_Select_', '_Response_');
                const satisfyTypes = satisfyTypesPerEntity.get(entityName) ?? {};
                satisfyTypes[responseName] = responseObj.satisfyType;
                satisfyTypesPerEntity.set(entityName, satisfyTypes);
            }
        }
    }

    // Generate Request schemas for each Insert schema
    for (const [insertExportName, schema] of insertSchemas.entries()) {
        const entityName = getEntityName(insertExportName);
        const selectExportName = insertExportName.replace('_Insert_', '_Select_');
        const insertFields = insertDateFields.get(insertExportName) ?? [];
        const selectFields = selectDateFields.get(selectExportName) ?? [];

        if (insertFields.length > 0 || selectFields.length > 0) {
            const requestObj = buildRequestSchemaExport(
                insertExportName,
                selectExportName,
                insertFields,
                selectFields,
                schema,
            );
            const exports = entitySchemas.get(entityName) ?? [];
            exports.push(requestObj);
            entitySchemas.set(entityName, exports);
            entitiesWithNetworkLayer.add(entityName);

            // Store satisfy type only if entity doesn't have type inference issues
            if (requestObj.satisfyType && !entitiesWithoutSatisfies.has(entityName)) {
                const requestName = insertExportName.replace('_Insert_', '_Request_');
                const satisfyTypes = satisfyTypesPerEntity.get(entityName) ?? {};
                satisfyTypes[requestName] = requestObj.satisfyType;
                satisfyTypesPerEntity.set(entityName, satisfyTypes);
            }
        }
    }

    return Array.from(entitySchemas.entries())
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([entityName, exports]) => {
            const hasNetworkLayer = entitiesWithNetworkLayer.has(entityName);
            const schemaStrings = exports.map((exp) => exp.code);
            // Always import DB types if there's a Response or Request schema
            const dbTypes = hasNetworkLayer ? [entityName] : [];
            const fileContent = buildGeneratedFileContent(schemaStrings, hasNetworkLayer, dbTypes);
            const satisfyTypes = satisfyTypesPerEntity.get(entityName);

            return {
                fileName: toEntitySchemaFileName(entityName),
                content: fileContent,
                satisfyTypes,
            };
        });
};

export const buildGeneratedFileContent = (
    generatedSchemas: string[],
    hasNetworkLayer: boolean = false,
    dbTypes: string[] = [],
) => {
    let imports = `import type { ZodType } from 'zod';\nimport { z } from 'zod';`;

    if (hasNetworkLayer) {
        imports += `\n\nimport type { DatabaseAsNetworkPayload } from '@db-types/safe';`;
    }

    if (dbTypes.length > 0) {
        const typeImports = dbTypes.map((t) => `${t}_Insert, ${t}_Select`).join(', ');
        imports += `\n\nimport type { ${typeImports} } from '@tables/safe';`;
    }

    return `${imports}

${generatedSchemas.join('\n\n')}
`;
};
