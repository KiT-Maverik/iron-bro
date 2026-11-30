import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
    dir: './',
});

const config: Config = {
    collectCoverage: true,
    collectCoverageFrom: [
        'src/contexts/**/*.fe.{ts,tsx}',
        'src/contexts/**/*.hook.{ts,tsx}',
        'src/contexts/**/*.hooks.{ts,tsx}',
        'src/contexts/**/*.utils.{ts,tsx}',
        'src/hooks/**/*.{ts,tsx}',
        'src/mcp/**/*.ts',
        'src/testing/utils/**/*.utils.{ts,tsx}',
        '!src/**/*.d.ts',
        '!src/**/*.spec.{ts,tsx}',
        '!src/testing/configs/**',
    ],
    coverageDirectory: '<rootDir>/docs/testing/unit-coverage-report',
    coverageProvider: 'v8',
    coverageReporters: ['html', 'lcov', 'json'],
    displayName: 'units',
    rootDir: '../../..',
    setupFilesAfterEnv: ['<rootDir>/src/testing/setup/unitTesting.setup.ts'],
    testEnvironment: 'jsdom',
    testMatch: ['<rootDir>/src/**/*.unit.spec.ts', '<rootDir>/src/**/*.unit.spec.tsx'],
    watchman: false,
};

export default createJestConfig(config);
