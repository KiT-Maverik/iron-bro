import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
    SignalAttribution_Schema,
    SignalReporter_Schema,
    SignalSupportingPublication_Schema,
} from './signalAttribution.schema.js';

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
    test('requires BOTH decisions but allows explicit null for unavailable attribution', () => {
        assert.equal(SignalAttribution_Schema.safeParse({}).success, false);
        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: null }).success, false);
        assert.equal(SignalAttribution_Schema.safeParse({ reporter: null }).success, false);
        assert.equal(
            SignalAttribution_Schema.safeParse({ supportingPublications: undefined, reporter: null }).success,
            false,
        );
        assert.equal(
            SignalAttribution_Schema.safeParse({ supportingPublications: null, reporter: undefined }).success,
            false,
        );

        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: [], reporter: null }).success, false);
        assert.equal(
            SignalAttribution_Schema.safeParse({ supportingPublications: null, reporter: null }).success,
            true,
        );
        assert.equal(
            SignalAttribution_Schema.safeParse({ supportingPublications: [publication], reporter: null }).success,
            true,
        );
        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: null, reporter }).success, false);
        assert.equal(
            SignalAttribution_Schema.safeParse({ supportingPublications: [publication], reporter }).success,
            false,
        );

        const missing = SignalAttribution_Schema.safeParse({});
        assert.equal(missing.success, false);
        if (!missing.success) {
            assert.deepEqual(missing.error.issues.map((issue) => issue.path.join('.')).sort(), [
                'reporter',
                'supportingPublications',
            ]);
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

    test('refuses legacy named reporter identity, contact details and account IDs', () => {
        assert.equal(SignalReporter_Schema.safeParse(null).success, true);
        for (const identity of [
            reporter,
            { firstName: 'Ada', lastName: 'Lovelace' },
            { linkedinId: 'ada-lovelace' },
            { displayName: 'Hidden human', userId: '00000000-0000-4000-8000-000000000001' },
            {},
            [],
        ]) {
            assert.equal(SignalReporter_Schema.safeParse(identity).success, false);
            assert.equal(
                SignalAttribution_Schema.safeParse({ supportingPublications: [publication], reporter: identity })
                    .success,
                false,
            );
        }
    });

    test('normalizes surrounding whitespace without changing metadata semantics', () => {
        const result = SignalAttribution_Schema.parse({
            supportingPublications: [
                { type: 'article', title: '  Research paper  ', url: '  https://example.org/paper  ' },
            ],
            reporter: null,
        });
        assert.equal(result.supportingPublications?.[0].title, 'Research paper');
        assert.equal(result.supportingPublications?.[0].url, 'https://example.org/paper');
        assert.equal(result.reporter, null);
    });
});
