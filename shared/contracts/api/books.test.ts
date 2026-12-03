import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BookSummary_Schema, GetBook_Input_Schema, GetBook_Output_Schema, ListBooks_Output_Schema } from './books';

const book = {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'clean-code',
    title: 'Clean Code',
    authors: ['Robert C. Martin'],
    coverUrl: null,
    publicationYear: 2008,
    signalSetId: '00000000-0000-4000-8000-000000000044',
};

test('book catalog contracts require a linked set and reject raw membership', () => {
    assert.equal(ListBooks_Output_Schema.safeParse({ books: [book] }).success, true);
    assert.equal(BookSummary_Schema.safeParse({ ...book, signalSetId: null }).success, false);
    assert.equal(BookSummary_Schema.safeParse({ ...book, signalIds: ['CI-001'] }).success, false);
    assert.equal(GetBook_Input_Schema.safeParse({ slug: 'clean-code' }).success, true);
    assert.equal(GetBook_Input_Schema.safeParse({ slug: '../clean-code' }).success, false);
});

test('detail contract supports descriptive bibliography', () => {
    assert.equal(
        GetBook_Output_Schema.safeParse({
            ...book,
            subtitle: null,
            description: 'Engineering principles.',
            authorDescription: null,
            url: null,
            isbn: null,
        }).success,
        true,
    );
});
