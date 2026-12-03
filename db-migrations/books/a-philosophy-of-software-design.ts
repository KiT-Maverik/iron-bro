import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/a-philosophy-of-software-design.js';

const book = {
    slug: 'a-philosophy-of-software-design',
    title: 'A Philosophy of Software Design',
    description: 'A guide to reducing software complexity through module boundaries, information hiding, and thoughtful interface design.',
    authors: ['John K. Ousterhout'],
    publicationYear: 2018,
    isbn: '9781732102200',
    url: 'https://web.stanford.edu/~ouster/cgi-bin/book.php',
    signalSetSlug: 'a-philosophy-of-software-design',
} satisfies BookSeed;

export default book;
