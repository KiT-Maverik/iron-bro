import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/unit-testing-principles-practices-patterns.js';

const book = {
    slug: 'unit-testing-principles-practices-patterns',
    title: 'Unit Testing',
    subtitle: 'Principles, Practices, and Patterns',
    description: 'Examines unit test quality, test design, isolation, refactoring resilience, and feedback value.',
    authors: ['Vladimir Khorikov'],
    publicationYear: 2020,
    isbn: '9781617296277',
    url: 'https://www.manning.com/books/unit-testing',
    signalSetSlug: 'unit-testing-principles-practices-patterns',
} satisfies BookSeed;

export default book;
