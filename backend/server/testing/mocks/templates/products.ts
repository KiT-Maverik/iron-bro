import { productsFactory } from '@art/factories';

import { art_WithProducts } from './arts.js';

export const product_ArtWithProducts_TShirt = productsFactory.make({
    artId: art_WithProducts.id,
    description: `T-shirt product prepared for ${art_WithProducts.title}.`,
    productType: 'T-shirt',
    title: `${art_WithProducts.title} T-shirt`,
});

export const product_ArtWithProducts_Hoodie = productsFactory.make({
    artId: art_WithProducts.id,
    description: `Hoodie product prepared for ${art_WithProducts.title}.`,
    productType: 'hoodie',
    title: `${art_WithProducts.title} Hoodie`,
});

export const product_ArtWithProducts_Mug = productsFactory.make({
    artId: art_WithProducts.id,
    description: `Mug product prepared for ${art_WithProducts.title}.`,
    productType: 'mug',
    title: `${art_WithProducts.title} Mug`,
});

export const product_ArtWithProducts_WallArt = productsFactory.make({
    artId: art_WithProducts.id,
    description: `Wall art product prepared for ${art_WithProducts.title}.`,
    productType: 'wall art',
    title: `${art_WithProducts.title} Wall Art`,
});
