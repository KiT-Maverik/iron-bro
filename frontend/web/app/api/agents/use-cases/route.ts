import { useCasesContent } from '../../../../content/useCases.content';

// Public, static and data-only. The same canonical records power the human page.
export const dynamic = 'force-static';

export function GET() {
    return Response.json(useCasesContent);
}
