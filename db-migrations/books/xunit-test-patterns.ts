import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/xunit-test-patterns.js';

const book = {
    slug: 'xunit-test-patterns',
    title: 'xUnit Test Patterns',
    subtitle: 'Refactoring Test Code',
    description: 'Test design patterns and smells for reliable, readable, maintainable automated tests.',
    authors: ['Gerard Meszaros'],
    publicationYear: 2007,
    isbn: '9780131495050',
    url: 'https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
