import type { DiscussionComment, DiscussionThreadEntry } from './discussionTypes';

/**
 * Present replies below their parents, regardless of API sort order.
 * Handles absent parents (e.g. on a previous cursor page) and cycles without
 * hiding comments. Indentation is capped in the view, not in the data model.
 */
export function flattenDiscussionThreads(comments: readonly DiscussionComment[]): DiscussionThreadEntry[] {
    const byId = new Map(comments.map((comment) => [comment.id, comment]));
    const children = new Map<string, DiscussionComment[]>();
    const roots: DiscussionComment[] = [];
    for (const comment of comments) {
        if (comment.parentCommentId && comment.parentCommentId !== comment.id && byId.has(comment.parentCommentId)) {
            const group = children.get(comment.parentCommentId) ?? [];
            group.push(comment);
            children.set(comment.parentCommentId, group);
        } else {
            roots.push(comment);
        }
    }
    const result: DiscussionThreadEntry[] = [];
    const visited = new Set<string>();
    function walk(root: DiscussionComment) {
        const stack: DiscussionThreadEntry[] = [{ comment: root, depth: 0 }];
        while (stack.length) {
            const current = stack.pop()!;
            if (visited.has(current.comment.id)) continue;
            visited.add(current.comment.id);
            result.push(current);
            const descendants = children.get(current.comment.id) ?? [];
            for (let index = descendants.length - 1; index >= 0; index--)
                stack.push({ comment: descendants[index]!, depth: current.depth + 1 });
        }
    }
    roots.forEach(walk);
    // A missing/hidden parent, a cycle, or pagination must never lose an item.
    comments.forEach((comment) => {
        if (!visited.has(comment.id)) walk(comment);
    });
    return result;
}
