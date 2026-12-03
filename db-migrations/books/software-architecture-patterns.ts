import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/software-architecture-patterns.js';

const book = {
    slug: 'software-architecture-patterns',
    title: 'Software Architecture Patterns',
    subtitle: 'Understanding Common Architecture Patterns and When to Use Them',
    description: 'Compares architecture styles, their trade-offs, and how their characteristics align with system needs.',
    authors: ['Mark Richards'],
    publicationYear: 2015,
    isbn: '9781491924242',
    url: 'https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
