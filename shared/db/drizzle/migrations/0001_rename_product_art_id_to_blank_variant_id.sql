ALTER TABLE "products" DROP CONSTRAINT "products_art_id_arts_id_fk";
--> statement-breakpoint
ALTER TABLE "products" RENAME COLUMN "art_id" TO "blank_variant_id";
--> statement-breakpoint
ALTER INDEX "products_art_id_idx" RENAME TO "products_blank_variant_id_idx";
