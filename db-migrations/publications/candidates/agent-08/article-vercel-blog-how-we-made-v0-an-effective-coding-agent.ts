import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-vercel-blog-how-we-made-v0-an-effective-coding-agent',
    type: 'article',
    title: 'How we made v0 an effective coding agent',
    url: 'https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent',
} satisfies PublicationSeed;

export default publication;
