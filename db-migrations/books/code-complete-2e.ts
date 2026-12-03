import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/code-complete-2e.js';

const book = {
    slug: 'code-complete-2e',
    title: 'Code Complete (2nd Edition)',
    subtitle: 'A Practical Handbook of Software Construction',
    description: 'A comprehensive guide to construction practices, implementation decisions, testing, and maintainability.',
    authors: ['Steve McConnell'],
    publicationYear: 2004,
    isbn: '9780735619678',
    url: 'https://www.microsoftpressstore.com/store/code-complete-9780735619678',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
