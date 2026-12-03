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
        assert.equal(SignalAttribution_Schema.safeParse({ supportingPublications: null, reporter }).success, true);
        assert.equal(
            SignalAttribution_Schema.safeParse({ supportingPublications: [publication], reporter }).success,
            true,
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
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ title: ' ', url: publication.url }).success,
            false,
        );
        assert.equal(SignalSupportingPublication_Schema.safeParse({ title: publication.title }).success, false);
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ ...publication, url: 'not a url' }).success,
            false,
        );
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

    test('requires a safe personal LinkedIn identifier, not an externally supplied URL', () => {
        assert.equal(SignalReporter_Schema.safeParse(reporter).success, true);
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, linkedinId: 'john-smith-123' }).success, true);
        for (const badId of [
            '',
            'ab',
            '-leading-hyphen',
            'trailing-hyphen-',
            'https://linkedin.com/in/person',
            'https://linkedin.com.evil.example/in/person',
            'javascript:alert(1)',
            '../evil',
            'joe?redirect=https://evil.example',
            'a'.repeat(101),
        ]) {
            assert.equal(SignalReporter_Schema.safeParse({ ...reporter, linkedinId: badId }).success, false);
        }
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, linkedinUrl: 'https://linkedin.com/in/person' }).success,
            false,
        );
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, firstName: '' }).success, false);
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, lastName: ' ' }).success, false);
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, firstName: `Ada${String.fromCharCode(0x202e)}.exe` }).success,
            false,
        );
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, lastName: `Bob${String.fromCharCode(10)}Evil` }).success,
            false,
        );
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, unknown: true }).success, false);
    });

    test('normalizes surrounding whitespace without changing metadata semantics', () => {
        const result = SignalAttribution_Schema.parse({
            supportingPublications: [{ type: 'article', title: '  Research paper  ', url: '  https://example.org/paper  ' }],
            reporter: { ...reporter, firstName: '  Ada  ' },
        });
        assert.equal(result.supportingPublications?.[0].title, 'Research paper');
        assert.equal(result.supportingPublications?.[0].url, 'https://example.org/paper');
        assert.equal(result.reporter?.firstName, 'Ada');
    });
});
