import type { Book_Insert } from '../../shared/db/src/tables/book.table.js';
import signalSet from '../signal-sets/antipatterns-1998.js';

const book = {
    slug: 'antipatterns-1998',
    title: 'AntiPatterns',
    subtitle: 'Refactoring Software, Architectures, and Projects in Crisis',
    description: 'Describes recurring unsuccessful software and architecture solutions and contextual ways to refactor them.',
    authors: ['William J. Brown', 'Raphael C. Malveau', 'Hays W. McCormick III', 'Thomas J. Mowbray'],
    publicationYear: 1998,
    isbn: '9780471197133',
    url: 'https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3',
    signalSetId: signalSet.id,
} satisfies Book_Insert;

export default book;
