import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
    SignalAttribution_Schema,
    SignalReporter_Schema,
    SignalSupportingPublication_Schema,
} from './signalAttribution.schema.js';

const publication = {
    title: 'A published software-engineering study',
    link: 'https://example.org/publication',
};
const reporter = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    linkedinUrl: 'https://www.linkedin.com/in/ada-lovelace',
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
            SignalSupportingPublication_Schema.safeParse({ title: ' ', link: publication.link }).success,
            false,
        );
        assert.equal(SignalSupportingPublication_Schema.safeParse({ title: publication.title }).success, false);
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ ...publication, link: 'not a url' }).success,
            false,
        );
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ ...publication, link: 'javascript:alert(1)' }).success,
            false,
        );
        assert.equal(
            SignalSupportingPublication_Schema.safeParse({ ...publication, unexpected: 'value' }).success,
            false,
        );
    });

    test('requires a personal LinkedIn URL for a named reporter', () => {
        assert.equal(SignalReporter_Schema.safeParse(reporter).success, true);
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, firstName: '' }).success, false);
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, lastName: ' ' }).success, false);
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, linkedinUrl: 'https://linkedin.com/in/person' }).success,
            true,
        );
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, linkedinUrl: 'https://linkedin.com/company/a' }).success,
            false,
        );
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, linkedinUrl: 'https://linkedin.com.evil.example/in/person' })
                .success,
            false,
        );
        assert.equal(
            SignalReporter_Schema.safeParse({ ...reporter, linkedinUrl: 'http://linkedin.com/in/person' }).success,
            false,
        );
        assert.equal(SignalReporter_Schema.safeParse({ ...reporter, unknown: true }).success, false);
    });

    test('normalizes surrounding whitespace without changing metadata semantics', () => {
        const result = SignalAttribution_Schema.parse({
            supportingPublications: [{ title: '  Research paper  ', link: '  https://example.org/paper  ' }],
            reporter: { ...reporter, firstName: '  Ada  ' },
        });
        assert.equal(result.supportingPublications?.[0].title, 'Research paper');
        assert.equal(result.supportingPublications?.[0].link, 'https://example.org/paper');
        assert.equal(result.reporter?.firstName, 'Ada');
    });
});
