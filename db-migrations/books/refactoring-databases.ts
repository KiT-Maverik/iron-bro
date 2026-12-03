import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/refactoring-databases.js';

const book = {
    slug: 'refactoring-databases',
    title: 'Refactoring Databases',
    subtitle: 'Evolutionary Database Design',
    description: 'Techniques for incremental schema evolution, data migration, database testing, and compatibility.',
    authors: ['Scott W. Ambler', 'Pramod J. Sadalage'],
    publicationYear: 2006,
    isbn: '9780321293534',
    url: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534',
    signalSetSlug: 'refactoring-databases',
} satisfies BookSeed;

export default book;
