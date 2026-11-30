import { z } from 'zod';

import { offerConstraints } from '@art/db/safe';

import { logger, id } from '@common';

import { proposition } from './proposition.schemas';

const offerTypeSchema = z.enum(offerConstraints.type.enum);

const offerExecutorScopeTypeSchema = z.enum(offerConstraints.executorScopeType.enum);

const offerApprovalPolicySchema = z.enum(offerConstraints.approvalPolicy.enum);

const offerFreezeTimeSchema = z.enum(offerConstraints.freezeTime.enum);

const contract_PercentRange = z.object({
    // Final agreed percentage share of profit for an executor role.
    max: z.number(),
    min: z.number(),
});

const contract_FeeRange = z.object({
    // Final agreed absolute fee boundaries in conditional units for an executor role.
    max: z.number(),
    min: z.number(),
});

const contract_ExecutorScope = z.object({
    // Frozen executor access model inherited from the finalized offer.
    type: offerExecutorScopeTypeSchema,
    uuid: id.nullish(),
});

const contract_MarketerScope = contract_ExecutorScope.extend({
    // Frozen list of page ids where marketer may publish under the agreed contract.
    publicationPageIds: z.array(id).min(1),
});

const contract_ArtistPermissions = z.object({
    // Finalized permission telling whether the artist can publish the result in their profile.
    publishing: z.boolean(),
});

const contract_ProductDesignerPermissions = z.object({
    // Finalized permission telling whether the product designer can publish the result in their profile.
    publishing: z.boolean(),
    // Only this product designer may create compositions with this art when enabled.
    exclusiveComposition: z.boolean(),
    // Allows recoloring / color processing of the art.
    colorization: z.boolean(),
    // Allows cropping the original image.
    crop: z.boolean(),
    // Allows resizing the original image.
    resizing: z.boolean(),
    // Allows combining this art with other arts in one composition.
    merge: z.boolean(),
    // Allows adding non-art elements to the final composition.
    compositionAddons: z.boolean(),
    // Allows disabling, hiding, or removing parts of the image.
    partialDisable: z.boolean(),
});

const contract_MarketerPermissions = z.object({
    // Allows the marketer to additionally publish the art on other pages under the same terms.
    republishing: z.boolean(),
    // Only this marketer may publish the art on marketer-owned pages when enabled.
    exclusivePublishing: z.boolean(),
    // Tells whether the marketer may edit SEO settings and page parameters after signing.
    editSeoPagesAfterSigning: z.boolean(),
});

const createContractExecutorTermsSchema = (
    permissions: z.ZodType<unknown>,
    scope: z.ZodType<unknown> = contract_ExecutorScope,
) =>
    z.object({
        // Final agreed profit share boundaries.
        reward: contract_PercentRange,
        // Final agreed absolute fee boundaries.
        fee: contract_FeeRange,
        // Frozen performer scope for this side.
        scope,
        // Frozen role permissions inherited from the accepted offer.
        permissions,
        // Final approval policy that governs this executor's deliverables.
        approvalPolicy: offerApprovalPolicySchema,
        // Whether this executor may terminate the deal early under agreed rules.
        canTerminateEarly: z.boolean(),
        // Whether this executor may request termination with a reason and await other approvals.
        canRequestTermination: z.boolean(),
        // Whether this executor had the right to negotiate their own terms.
        canNegotiateTerms: z.boolean(),
        // Frozen artist message/instructions for this executor.
        message: z.string().min(1).max(1000),
        // Freeze period accepted by this executor.
        freezeTime: offerFreezeTimeSchema,
        // Optional custom freeze date.
        freezeTimeDate: z.iso.date().nullish(),
    });

const contract_ArtistTerms = createContractExecutorTermsSchema(contract_ArtistPermissions);

const contract_ProductDesignerTerms = createContractExecutorTermsSchema(contract_ProductDesignerPermissions).extend({
    // Final resulting products created under this contract.
    // Array form allows one offer/contract to be linked to multiple products using the same art.
    productIds: z.array(id).min(1),
});

const contract_MarketerTerms = createContractExecutorTermsSchema(
    contract_MarketerPermissions,
    contract_MarketerScope,
).extend({
    // Final set of pages where the marketer actually published the art under this contract.
    pageIds: z.array(id).min(1),
});

const contract_Propositions = z.object({
    artist: proposition.pick({ offer: true }),
    productDesigner: proposition.pick({ offer: true }),
    marketer: proposition.pick({ offer: true }),
});

export const contract = logger
    .extend({
        // Unique identifier of the finalized contract record.
        id,
        // Link to the original accepted offer that was finalized into this contract.
        offerId: id,
        // Art that this finalized contract is attached to.
        artId: id,
        published: z.boolean(),
        title: z.string().min(1).max(100),
        description: z.string().min(1).max(1000),
        // Final immutable snapshot of all agreed terms and permissions.
        terms: contract_ArtistTerms,
        // Proposition references for each contract participant.
        propositions: contract_Propositions,
        // Carries forward the offer lifecycle type that the parties agreed to.
        type: offerTypeSchema,
        validFrom: z.iso.datetime({ local: true }).nullish(),
        validTo: z.iso.datetime({ local: true }).nullish(),
        // Exclusive contract means no parallel contract should exist for the same art.
        exclusive: z.boolean(),
        // Finalized contract is sealed and no longer editable.
        sealed: z.boolean(),
        // Timestamp when the offer became a finalized contract after all parties agreed.
        finalizedOn: z.iso.datetime({ local: true }),
    })
    .describe(
        'finalized offer snapshot that records the immutable agreement and actual deliverable references for each side.',
    );

export type Contract = z.infer<typeof contract>;
