import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/clean-architecture.js';

const book = {
    slug: 'clean-architecture',
    title: 'Clean Architecture',
    subtitle: "A Craftsman's Guide to Software Structure and Design",
    description: 'Examines architecture boundaries, dependency direction, component structure, and changeability.',
    authors: ['Robert C. Martin'],
    publicationYear: 2017,
    isbn: '9780134494166',
    url: 'https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
