import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { SignalAttribution_Schema, SignalSupportingPublication_Schema } from './signalAttribution.schema.js';

const publication = {
    title: 'A published software-engineering study',
    type: 'article' as const,
    url: 'https://example.org/publication',
};
const reporter = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    linkedinId: 'ada-lovelace',
};

describe('signal attribution schemas', () => {
    test('requires one explicit supporting-publication decision and rejects human reporter fields', () => {
        assert.equal(SignalAttribution_Schema.safeParse({}).success, false);
        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: null }).success, true);
        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: [] }).success, false);
        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: [publication] }).success, true);
        for (const forbidden of [null, reporter, { firstName: 'Ada' }, {}]) {
            assert.equal(
                SignalAttribution_Schema.safeParse({ supportingPublications: null, reporter: forbidden }).success,
                false,
            );
        }
    });

    test('requires publication titles and valid web links', () => {
        assert.equal(SignalSupportingPublication_Schema.safeParse(publication).success, true);
        assert.equal(SignalSupportingPublication_Schema.safeParse({ title: ' ', url: publication.url }).success, false);
        assert.equal(SignalSupportingPublication_Schema.safeParse({ title: publication.title }).success, false);
        assert.equal(SignalSupportingPublication_Schema.safeParse({ ...publication, url: 'not a url' }).success, false);
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ ...publication, url: 'javascript:alert(1)' }).success,
            false,
        );
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ ...publication, unexpected: 'value' }).success,
            false,
        );
        for (const link of [
            'https://user:password@example.org/post',
            'https://example.org@evil.example/post',
            'data:text/html,<script>alert(1)</script>',
            'https://example.org/' + 'x'.repeat(2100),
        ]) {
            assert.equal(SignalSupportingPublication_Schema.safeParse({ ...publication, url: link }).success, false);
        }
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({
                ...publication,
                title: `Bad${String.fromCharCode(0x202e)}title`,
            }).success,
            false,
        );
    });

    test('normalizes surrounding whitespace without changing metadata semantics', () => {
        const result = SignalAttribution_Schema.parse({
            supportingPublications: [
                { type: 'article', title: '  Research paper  ', url: '  https://example.org/paper  ' },
            ],
        });
        assert.equal(result.supportingPublications?.[0].title, 'Research paper');
        assert.equal(result.supportingPublications?.[0].url, 'https://example.org/paper');
    });
});
