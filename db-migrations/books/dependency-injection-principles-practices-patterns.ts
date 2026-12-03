import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/dependency-injection-principles-practices-patterns.js';

const book = {
    slug: 'dependency-injection-principles-practices-patterns',
    title: 'Dependency Injection',
    subtitle: 'Principles, Practices, and Patterns',
    description: 'Explains dependency injection, composition roots, object lifetimes, and design trade-offs.',
    authors: ['Steven van Deursen', 'Mark Seemann'],
    publicationYear: 2019,
    isbn: '9781617294730',
    url: 'https://www.manning.com/books/dependency-injection-principles-practices-patterns',
    signalSetSlug: 'dependency-injection-principles-practices-patterns',
} satisfies BookSeed;

export default book;
