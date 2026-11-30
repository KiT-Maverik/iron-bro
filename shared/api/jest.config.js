export default {
    displayName: '@art/api',
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>'],
    testMatch: ['**/*.spec.ts'],
    moduleNameMapper: {
        '^@utils/(.*)$': '<rootDir>/utils/$1',
        '^@utils$': '<rootDir>/utils',
    },
    collectCoverageFrom: [
        'utils/**/*.ts',
        '!utils/**/*.spec.ts',
        '!utils/**/index.ts',
    ],
    coveragePathIgnorePatterns: [
        '/node_modules/',
        '/dist/',
        '/docs/',
    ],
};
