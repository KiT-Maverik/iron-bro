import { z } from 'zod';

export const propositionTermState = z.enum(['enabled', 'disabled', 'open']);

const PropositionBaseTerms_Schema = z.object({
    approvalPolicy: propositionTermState,
    canNegotiateTerms: propositionTermState,
    canRequestTermination: propositionTermState,
    canTerminateEarly: propositionTermState,
    fee: propositionTermState,
    freezeTime: propositionTermState,
    message: propositionTermState,
    reward: propositionTermState,
    scope: propositionTermState,
});

export const PropositionArtistTerms_Schema = z
    .object({
        publishing: propositionTermState,
    })
    .merge(PropositionBaseTerms_Schema);

export const PropositionProductDesignerTerms_Schema = z
    .object({
        publishing: propositionTermState,
        exclusiveComposition: propositionTermState,
        offerExistingProducts: propositionTermState,
        colorization: propositionTermState,
        crop: propositionTermState,
        resizing: propositionTermState,
        merge: propositionTermState,
        compositionAddons: propositionTermState,
        partialDisable: propositionTermState,
        requiredProducts: propositionTermState,
        allowedProducts: propositionTermState,
    })
    .merge(PropositionBaseTerms_Schema);

export const PropositionMarketerTerms_Schema = z
    .object({
        republishing: propositionTermState,
        exclusivePublishing: propositionTermState,
        editSeoPagesAfterSigning: propositionTermState,
    })
    .merge(PropositionBaseTerms_Schema);

export const PropositionTerms_Schema = z.object({
    artist: PropositionArtistTerms_Schema,
    productDesigner: PropositionProductDesignerTerms_Schema,
    marketer: PropositionMarketerTerms_Schema,
});

export type PropositionTerms = z.infer<typeof PropositionTerms_Schema>;
