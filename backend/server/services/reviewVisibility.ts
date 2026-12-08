/** Revoking an unlisted link must never upgrade a Free-created review to Premium private access. */
export function visibilityAfterShareRevocation(createdTier: 'free' | 'premium'): 'unlisted' | 'private' {
    return createdTier === 'free' ? 'unlisted' : 'private';
}
