export const dbAccessRules = {
    paths: [
        {
            name: '@art/db/restricted',
            message: 'Database restricted runtime API is backend-only. Use @art/db/safe instead.',
        },
        {
            name: '@art/db/restricted/types',
            message: 'Database restricted types are backend-only. Use @art/db/safe/types instead.',
        },
    ],

    patterns: [
        {
            group: ['@art/db/restricted/**'],
            message: 'Database restricted API is backend-only.',
        },
    ],
};

export const serverAccessRules = {
    paths: [
        {
            name: '@art/server',
            message: 'Server package is backend-only. Use its public contract package instead.',
        },
    ],

    patterns: [
        {
            group: ['@art/server/**'],
            message: 'Server package is backend-only.',
        },
    ],
};

export const authSchemaImportRules = {
    paths: [
        {
            name: '@art/contracts/schemas/auth.schemas',
            message: 'Do not import auth schemas directly. Use @art/contracts/api.',
        },
        {
            name: '@art/contracts/schemas/auth.schemas.js',
            message: 'Do not import auth schemas directly. Use @art/contracts/api.',
        },
    ],

    patterns: [
        {
            group: ['@art/contracts/schemas/auth.schemas/**'],
            message: 'Do not import auth schemas directly. Use @art/contracts/api.',
        },
    ],
};

export function getRestrictedImportsConfig(options = {}) {
    const { includeDb = true, includeServer = true, includeAuthSchemas = false } = options;

    const paths = [];
    const patterns = [];

    if (includeDb) {
        paths.push(...dbAccessRules.paths);
        patterns.push(...dbAccessRules.patterns);
    }

    if (includeServer) {
        paths.push(...serverAccessRules.paths);
        patterns.push(...serverAccessRules.patterns);
    }

    if (includeAuthSchemas) {
        paths.push(...authSchemaImportRules.paths);
        patterns.push(...authSchemaImportRules.patterns);
    }

    return {
        paths,
        patterns: patterns.length > 0 ? patterns : undefined,
    };
}
