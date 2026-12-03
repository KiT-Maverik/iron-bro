import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: 'react-choosing-state-structure',
    type: 'article',
    title: 'Choosing the State Structure',
    url: 'https://react.dev/learn/choosing-the-state-structure',
} satisfies PublicationSeed;

export default publication;
