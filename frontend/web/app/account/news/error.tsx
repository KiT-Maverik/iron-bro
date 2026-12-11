'use client';

import { ErrorState } from '../../_components/ErrorState';

/** Keep a temporary News API failure inside the account section, with a retry path. */
export default function NewsError({ reset }: { reset: () => void }) {
    return (
        <ErrorState
            title="News temporarily unavailable"
            messages={['We could not load the latest news. Please try again.']}
            actionLabel="Try again"
            onAction={reset}
        />
    );
}
