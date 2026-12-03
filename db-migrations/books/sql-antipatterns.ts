import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/sql-antipatterns.js';

const book = {
    slug: 'sql-antipatterns',
    title: 'SQL Antipatterns',
    subtitle: 'Avoiding the Pitfalls of Database Programming',
    description: 'Recurring SQL schema and query design problems, with practical, context-sensitive alternatives.',
    authors: ['Bill Karwin'],
    publicationYear: 2010,
    isbn: '9781934356555',
    url: 'https://www.pragprog.com/titles/bksqla/',
    signalSetSlug: 'sql-antipatterns',
} satisfies BookSeed;

export default book;
