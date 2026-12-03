import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-aietalks-talks-i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
    type: 'article',
    title: 'Third-party detailed recap of the talk',
    url: 'https://aietalks.com/talks/i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
} satisfies PublicationSeed;

export default publication;
