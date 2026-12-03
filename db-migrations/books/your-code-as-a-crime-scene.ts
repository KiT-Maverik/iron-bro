import type { BookSeed } from '../types.js';
import signalSet from '../signal-sets/your-code-as-a-crime-scene.js';

const book = {
    slug: 'your-code-as-a-crime-scene',
    title: 'Your Code as a Crime Scene',
    subtitle: 'Use Forensic Techniques to Arrest Defects, Bottlenecks, and Bad Design in Your Programs',
    description: 'Applies version-control history and code structure to detect possible hotspots for investigation.',
    authors: ['Adam Tornhill'],
    publicationYear: 2015,
    isbn: '9781680500387',
    url: 'https://pragprog.com/titles/atcrime/your-code-as-a-crime-scene/',
    signalSetSlug: 'your-code-as-a-crime-scene',
} satisfies BookSeed;

export default book;
