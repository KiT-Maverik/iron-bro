import type { useCasesContent } from './useCases.content';
import type { UseCase } from './useCase.types';

export type UseCaseId = (typeof useCasesContent.items)[number]['id'];

/** All standard use-case fields, plus an explicit, type-checked detail reference. */
export type LandingUseCase = UseCase & {
    useCaseId: UseCaseId;
};

export type LandingPremiumUseCase = LandingUseCase & {
    description: string;
};
