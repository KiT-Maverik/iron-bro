import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/software-engineering-at-google.js';

const book = {
    slug: 'software-engineering-at-google',
    title: 'Software Engineering at Google',
    subtitle: 'Lessons Learned from Programming Over Time',
    description: 'Engineering practices for maintaining large software systems, including testing, review, and change management.',
    authors: ['Titus Winters', 'Tom Manshreck', 'Hyrum Wright'],
    publicationYear: 2020,
    isbn: '9781492082781',
    url: 'https://www.oreilly.com/library/view/software-engineering-at/9781492082781/',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
