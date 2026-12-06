/**
 * A presentation index over canonical detailed cases.
 * Every challenge, approach, benefit and access category comes from useCasesContent;
 * homepage previews and /api/agents/use-cases cannot drift into different policies.
 */
import { useCasesContent } from './useCases.content';
import type { LandingHighGroundUseCase, LandingUseCase, UseCaseId } from './landingUseCase.types';

function caseById(useCaseId: UseCaseId): LandingUseCase {
    const detail = useCasesContent.items.find((item) => item.id === useCaseId);
    if (!detail) throw new Error(`Unknown canonical use case: ${useCaseId}`);
    return { ...detail, id: `landing-${detail.accessCategory}-${useCaseId}`, useCaseId };
}

function highlight(useCaseId: UseCaseId, description: string): LandingHighGroundUseCase {
    const detail = caseById(useCaseId);
    if (detail.accessCategory !== 'the-high-ground') throw new Error(`Not a High Ground use case: ${useCaseId}`);
    return { ...detail, description };
}

export const landingUseCasesContent = {
    slopwalkerPreviews: [caseById('ai-blind-spots'), caseById('engineering-publications'), caseById('no-review-brief')],
    highGroundHighlights: [
        highlight(
            'distributed-multi-agent-review',
            'One Review Session, ten independent agents, stable signal assignments and progress you can resume in any chat.',
        ),
        highlight('remember-every-project', 'Save reusable Review Profiles for recurring project contexts.'),
        highlight('exploratory-review', 'Sample beyond the familiar checklist.'),
        highlight('private-signal-arsenal', 'Create reusable private collections of published signals.'),
        highlight('custom-signal-thresholds', 'Apply your human-approved evidence thresholds to new selections.'),
        highlight('ci-review-results', 'Feed structured observed outcomes into your own CI quality gates.'),
    ],
} as const satisfies {
    slopwalkerPreviews: readonly LandingUseCase[];
    highGroundHighlights: readonly LandingHighGroundUseCase[];
};
