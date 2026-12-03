import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/clean-code-1e.js';

const book = {
    slug: 'clean-code-1e',
    title: 'Clean Code (1st Edition)',
    subtitle: 'A Handbook of Agile Software Craftsmanship',
    description: 'Explores maintainable code through naming, functions, tests, complexity management, and refactoring.',
    authors: ['Robert C. Martin'],
    publicationYear: 2008,
    isbn: '9780132350884',
    url: 'https://www.pearson.com/en-us/subject-catalog/p/redirected-product/P200000009044/9780132350884',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
