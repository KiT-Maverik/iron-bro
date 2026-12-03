import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/working-effectively-with-legacy-code.js';

const book = {
    slug: 'working-effectively-with-legacy-code',
    title: 'Working Effectively with Legacy Code',
    description: 'Safely modifying legacy software through seams, characterization tests, and dependency control.',
    authors: ['Michael C. Feathers'],
    publicationYear: 2004,
    isbn: '9780131177055',
    url: 'https://www.pearson.com/en-us/subject-catalog/p/Feathers-FEATHERS-WORK-EFFECT-LEG-CODE-p-1/P200000008984/9780131177055',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
