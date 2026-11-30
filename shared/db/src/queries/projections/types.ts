import type { Art_Select, Product_Select } from '@tables/restricted';

export type ArtSummary_Projection = Pick<Art_Select, 'id' | 'description' | 'title' | 'style' | 'tags' | 'previewUrl'>;

export type ProductSummary_Projection = Pick<Product_Select, 'id' | 'title' | 'description' | 'productType'>;

export type EntitiesQty_Projection = {
    entitiesQty: number;
};
