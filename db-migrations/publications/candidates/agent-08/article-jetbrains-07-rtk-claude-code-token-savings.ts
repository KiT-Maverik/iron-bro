import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-jetbrains-07-rtk-claude-code-token-savings',
    type: 'article',
    title: 'Does “rtk” skill really cut agent tokens by 60–90%? We tested it',
    url: 'https://blog.jetbrains.com/ai/2026/07/rtk-claude-code-token-savings/',
} satisfies PublicationSeed;

export default publication;
