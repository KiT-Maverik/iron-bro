import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/release-it-1e.js';

const book = {
    slug: 'release-it-1e',
    title: 'Release It! (1st Edition)',
    subtitle: 'Design and Deploy Production-Ready Software',
    description: 'Production stability principles, failure modes, resilience patterns, and operational considerations.',
    authors: ['Michael T. Nygard'],
    publicationYear: 2007,
    isbn: '9780978739218',
    url: 'https://openlibrary.org/books/OL8592978M/Release_It%21',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
