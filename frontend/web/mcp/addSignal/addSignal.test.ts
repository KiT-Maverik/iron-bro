import assert from 'node:assert/strict';
import { test } from 'node:test';

import { AddSignal_Input_Schema } from '@iron-bro/contracts/mcp';

import { handleAddSignal } from './addSignal';

test('add_signal fails closed without publishing an unreviewed proposal', async () => {
    const response = await handleAddSignal(
        AddSignal_Input_Schema.parse({
            name: 'Noisy generated tests',
            summary: 'Too much unrelated testing logic',
            source: 'ai',
            category: 'test-quality',
            areas: ['tests', 'frontend'],
            architectureStyles: ['microfrontends'],
            languages: ['typescript'],
            frameworks: ['react'],
            problem: 'Multi-purpose test obscures failing behavior',
            consequences: 'Expensive and fragile maintenance',
            detection: 'Inspect long UI tests for unrelated assertions',
            remediation: 'Split by independent observable behavior',
            exceptions: 'A deliberate end-to-end user journey',
            supportingPublications: null,
            attributeToMyAccount: false,
        }),
    );
    assert.equal('isError' in response && response.isError, true);
    assert.match(response.content[0].text, /MCP_AUTH_REQUIRED/);
});
