import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/secure-by-design.js';

const book = {
    slug: 'secure-by-design',
    title: 'Secure by Design',
    description: 'Security-oriented design for expressing domain rules, enforcing invariants, and reducing unsafe states.',
    authors: ['Dan Bergh Johnsson', 'Daniel Deogun', 'Daniel Sawano'],
    publicationYear: 2019,
    isbn: '9781617294358',
    url: 'https://www.manning.com/books/secure-by-design',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
