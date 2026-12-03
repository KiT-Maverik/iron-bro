import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/clean-code-2e.js';

const book = {
    slug: 'clean-code-2e',
    title: 'Clean Code (2nd Edition)',
    subtitle: 'A Handbook of Agile Software Craftsmanship',
    description: 'Updated edition on code quality, component boundaries, tests, refactoring, and software craftsmanship.',
    authors: ['Robert C. Martin'],
    publicationYear: 2025,
    isbn: '9780135398579',
    url: 'https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
