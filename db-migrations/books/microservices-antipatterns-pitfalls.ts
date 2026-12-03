import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/microservices-antipatterns-pitfalls.js';

const book = {
    slug: 'microservices-antipatterns-pitfalls',
    title: 'Microservices AntiPatterns and Pitfalls',
    description: 'Describes pitfalls in microservice boundaries, data ownership, resilience, and distributed architecture.',
    authors: ['Mark Richards'],
    publicationYear: 2016,
    isbn: '9781491963319',
    url: 'https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
