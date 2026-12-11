import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deriveSignalSetDirectoryMetadata, type SetDirectoryMember } from './setDirectoryMetadata.js';

const first: SetDirectoryMember = {
    category: 'ARC',
    areas: ['backend', 'ci-cd'],
    architectureStyles: ['microservices'],
    languages: ['typescript'],
    frameworks: ['react'],
    runtimes: ['nodejs'],
    ecosystems: ['npm'],
    tools: ['eslint'],
    agentEnvironments: ['claude-code'],
};
const second: SetDirectoryMember = {
    ...first,
    category: 'SEC',
    areas: ['backend'],
    languages: ['python', 'typescript'],
    frameworks: ['fastapi'],
};

test('directory metadata derives live, distinct facets and counts from members', () => {
    assert.deepEqual(deriveSignalSetDirectoryMetadata([first, second]), {
        signalCount: 2,
        categories: ['ARC', 'SEC'],
        areas: ['backend', 'ci-cd'],
        architectureStyles: ['microservices'],
        languages: ['python', 'typescript'],
        frameworks: ['fastapi', 'react'],
        runtimes: ['nodejs'],
        ecosystems: ['npm'],
        tools: ['eslint'],
        agentEnvironments: ['claude-code'],
    });
});

test('empty and changed membership never returns stale values', () => {
    const empty = deriveSignalSetDirectoryMetadata([]);
    assert.equal(empty.signalCount, 0);
    assert.deepEqual(empty.languages, []);
    assert.deepEqual(empty.categories, []);
    assert.deepEqual(deriveSignalSetDirectoryMetadata([second]).frameworks, ['fastapi']);
});
