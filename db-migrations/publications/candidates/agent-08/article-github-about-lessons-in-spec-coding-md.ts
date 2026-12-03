import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-github-about-lessons-in-spec-coding-md',
    type: 'article',
    title: 'Lessons from 500K Lines of Spec-Driven Agent Coding',
    url: 'https://github.com/jlevy/speculate/blob/main/about/lessons_in_spec_coding.md',
} satisfies PublicationSeed;

export default publication;
