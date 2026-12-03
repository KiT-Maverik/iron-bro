import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/designing-data-intensive-applications.js';

const book = {
    slug: 'designing-data-intensive-applications',
    title: 'Designing Data-Intensive Applications',
    subtitle: 'The Big Ideas Behind Reliable, Scalable, and Maintainable Systems',
    description: 'Explores data models, storage engines, distributed systems, consistency, reliability, and scalability.',
    authors: ['Martin Kleppmann'],
    publicationYear: 2017,
    isbn: '9781491903063',
    url: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/',
    signalSetSlug: 'designing-data-intensive-applications',
} satisfies BookSeed;

export default book;
