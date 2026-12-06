import type { useCasesContent } from './useCases.content';
import type { UseCase } from './useCase.types';

export type UseCaseId = (typeof useCasesContent.items)[number]['id'];
export type LandingUseCase = UseCase & { useCaseId: UseCaseId };
export type LandingHighGroundUseCase = LandingUseCase & { description: string };
