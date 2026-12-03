import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/effective-typescript-2e.js';

const book = {
    slug: 'effective-typescript-2e',
    title: 'Effective TypeScript (2nd Edition)',
    subtitle: '83 Specific Ways to Improve Your TypeScript',
    description: 'Practical guidance on TypeScript type design, inference, API modeling, and maintainable typed code.',
    authors: ['Dan Vanderkam'],
    publicationYear: 2024,
    isbn: '9781098155056',
    url: 'https://www.oreilly.com/library/view/effective-typescript-2nd/9781098155056/',
    signalSetSlug: 'effective-typescript-2e',
} satisfies BookSeed;

export default book;
