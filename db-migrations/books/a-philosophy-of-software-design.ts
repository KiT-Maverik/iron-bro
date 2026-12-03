import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/a-philosophy-of-software-design.js';

const book = {
    slug: 'a-philosophy-of-software-design',
    title: 'A Philosophy of Software Design',
    description: 'A guide to reducing software complexity through module boundaries, information hiding, and thoughtful interface design.',
    authors: ['John K. Ousterhout'],
    publicationYear: 2018,
    isbn: '9781732102200',
    url: 'https://web.stanford.edu/~ouster/cgi-bin/book.php',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
