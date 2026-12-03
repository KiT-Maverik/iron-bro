import { qaContent } from '../../../../content/qa.content';

// Public, static and data-only. It shares its source with /qa.
export const dynamic = 'force-static';

export function GET() {
    return Response.json(qaContent);
}
