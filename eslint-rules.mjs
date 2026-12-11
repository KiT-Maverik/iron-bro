export const dbAccessRules = {
    paths: [
        {
            name: '@iron-bro/db/restricted',
            message: 'Database restricted runtime API is backend-only. Use @iron-bro/db/safe instead.',
        },
        {
            name: '@iron-bro/db/restricted/types',
            message: 'Database restricted types are backend-only. Use @iron-bro/db/safe/types instead.',
        },
    ],

    patterns: [
        {
            group: ['@iron-bro/db/restricted/**'],
            message: 'Database restricted API is backend-only.',
        },
    ],
};

export const serverAccessRules = {
    paths: [
        {
            name: '@iron-bro/server',
            message: 'Server package is backend-only. Use its public contract package instead.',
        },
    ],

    patterns: [
        {
            group: ['@iron-bro/server/**'],
            message: 'Server package is backend-only.',
        },
    ],
};

export const authSchemaImportRules = {
    paths: [
        {
            name: '@iron-bro/contracts/schemas/auth.schemas',
            message: 'Do not import auth schemas directly. Use @iron-bro/contracts/api.',
        },
        {
            name: '@iron-bro/contracts/schemas/auth.schemas.js',
            message: 'Do not import auth schemas directly. Use @iron-bro/contracts/api.',
        },
    ],

    patterns: [
        {
            group: ['@iron-bro/contracts/schemas/auth.schemas/**'],
            message: 'Do not import auth schemas directly. Use @iron-bro/contracts/api.',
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
