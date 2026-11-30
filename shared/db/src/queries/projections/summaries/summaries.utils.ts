import { Arts_Table, Products_Table } from '@tables/restricted';
import type { ObjectAsProjection } from '@db-types/safe';

import type { ArtSummary_Projection, ProductSummary_Projection } from '../types';

export const artSummary_Projection = {
    id: Arts_Table.id,
    description: Arts_Table.description,
    title: Arts_Table.title,
    style: Arts_Table.style,
    tags: Arts_Table.tags,
    previewUrl: Arts_Table.previewUrl,
} satisfies ObjectAsProjection<ArtSummary_Projection>;

export const productSummary_Projection = {
    id: Products_Table.id,
    title: Products_Table.title,
    description: Products_Table.description,
    productType: Products_Table.productType,
} satisfies ObjectAsProjection<ProductSummary_Projection>;
