import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/the-clean-coder.js';

const book = {
    slug: 'the-clean-coder',
    title: 'The Clean Coder',
    subtitle: 'A Code of Conduct for Professional Programmers',
    description: 'Professional practices covering commitments, testing, estimation, collaboration, and quality.',
    authors: ['Robert C. Martin'],
    publicationYear: 2011,
    isbn: '9780137081073',
    url: 'https://www.informit.com/store/clean-coder-a-code-of-conduct-for-professional-programmers-9780137081073',
    signalSetSlug: 'the-clean-coder',
} satisfies BookSeed;

export default book;
