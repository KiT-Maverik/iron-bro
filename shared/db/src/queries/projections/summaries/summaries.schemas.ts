import type { ZodType } from 'zod';

import { Art_Select_Schema, Product_Select_Schema } from '@schemas/safe';

import type { ArtSummary_Projection, ProductSummary_Projection } from '../types';

export const artSummary_ProjectionSchema = Art_Select_Schema.pick({
    id: true,
    description: true,
    title: true,
    style: true,
    tags: true,
    previewUrl: true,
}) satisfies ZodType<ArtSummary_Projection>;

export const productSummary_ProjectionSchema = Product_Select_Schema.pick({
    id: true,
    title: true,
    description: true,
    productType: true,
}) satisfies ZodType<ProductSummary_Projection>;
