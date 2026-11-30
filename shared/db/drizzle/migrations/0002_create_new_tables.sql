CREATE TYPE "blank_variant_status" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED', 'DISCONTINUED');
--> statement-breakpoint
CREATE TYPE "order_status" AS ENUM ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED');
--> statement-breakpoint
CREATE TYPE "payment_status" AS ENUM ('PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED', 'CANCELLED');
--> statement-breakpoint
CREATE TYPE "fulfillment_status" AS ENUM ('UNFULFILLED', 'PARTIALLY_FULFILLED', 'FULFILLED', 'SHIPPED', 'DELIVERED', 'CANCELLED');
--> statement-breakpoint
CREATE TYPE "currency" AS ENUM ('USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'UAH');
--> statement-breakpoint
CREATE TYPE "attribute_data_type" AS ENUM ('TEXT', 'NUMBER', 'BOOLEAN', 'ENUM', 'MULTI_ENUM');
--> statement-breakpoint
CREATE TYPE "blank_slot_type" AS ENUM ('CHEST', 'BACK', 'LEFT_CHEST', 'RIGHT_CHEST', 'CENTER_FRONT', 'CENTER_BACK', 'FULL_FRONT', 'FULL_BACK', 'SLEEVE', 'CUSTOM');
--> statement-breakpoint
CREATE TYPE "supplier_status" AS ENUM ('ONBOARDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED', 'ARCHIVED');
--> statement-breakpoint
CREATE TYPE "supplier_blank_variant_availability" AS ENUM ('UNKNOWN', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED', 'ON_REQUEST');
--> statement-breakpoint
CREATE TYPE "supplier_blank_variant_currency" AS ENUM ('USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'UAH');
--> statement-breakpoint
CREATE TYPE "supplier_member_role" AS ENUM ('ADMIN', 'MANAGER', 'MEMBER', 'VIEWER');
--> statement-breakpoint
CREATE TYPE "supplier_member_status" AS ENUM ('ACTIVE', 'INACTIVE', 'INVITED', 'SUSPENDED');
--> statement-breakpoint
CREATE TABLE "blanks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attribute_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attributes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"data_type" "attribute_data_type" NOT NULL,
	"unit" text,
	"filterable" boolean DEFAULT false NOT NULL,
	"comparable" boolean DEFAULT false NOT NULL,
	"searchable" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suppliers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"status" "supplier_status" DEFAULT 'ONBOARDING' NOT NULL,
	"website_url" text,
	"description" text DEFAULT '' NOT NULL,
	"internal_description" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blank_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"blank_id" uuid NOT NULL,
	"code" text NOT NULL,
	"status" "blank_variant_status" DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blank_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"blank_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"slot_type" "blank_slot_type" NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"view_box" text NOT NULL,
	"boundary_path" text NOT NULL,
	"safe_area_path" text NOT NULL,
	"bleed_path" text,
	"width_mm" double precision NOT NULL,
	"height_mm" double precision NOT NULL,
	"min_width_px" integer NOT NULL,
	"min_height_px" integer NOT NULL,
	"recommended_width_px" integer NOT NULL,
	"recommended_height_px" integer NOT NULL,
	"min_dpi" integer NOT NULL,
	"recommended_dpi" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"user_id" uuid,
	"customer_email" text NOT NULL,
	"customer_name" text NOT NULL,
	"currency" "currency" NOT NULL,
	"subtotal_minor" integer NOT NULL,
	"discount_minor" integer DEFAULT 0 NOT NULL,
	"shipping_minor" integer DEFAULT 0 NOT NULL,
	"tax_minor" integer DEFAULT 0 NOT NULL,
	"total_minor" integer NOT NULL,
	"order_status" "order_status" NOT NULL,
	"payment_status" "payment_status" NOT NULL,
	"fulfillment_status" "fulfillment_status" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"type" text NOT NULL,
	"recipient_name" text NOT NULL,
	"phone" text,
	"country_code" text NOT NULL,
	"region" text,
	"city" text NOT NULL,
	"postal_code" text NOT NULL,
	"address_line_1" text NOT NULL,
	"address_line_2" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"product_id" uuid,
	"product_title" text NOT NULL,
	"product_type" text NOT NULL,
	"product_preview_url" text,
	"product_options" jsonb NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_minor" integer NOT NULL,
	"total_price_minor" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"art_id" uuid,
	"product_id" uuid,
	"site_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "pins_single_target_check" CHECK (num_nonnulls("art_id", "product_id", "site_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "product_art_placements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"art_id" uuid NOT NULL,
	"slot_id" uuid NOT NULL,
	"x" double precision NOT NULL,
	"y" double precision NOT NULL,
	"width" double precision NOT NULL,
	"height" double precision NOT NULL,
	"rotation_deg" double precision DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blank_attribute_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"blank_id" uuid NOT NULL,
	"attribute_set_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attribute_set_attributes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attribute_set_id" uuid NOT NULL,
	"attribute_id" uuid NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"filterable" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attribute_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attribute_id" uuid NOT NULL,
	"value" text NOT NULL,
	"label" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blank_variant_attribute_values" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"blank_variant_id" uuid NOT NULL,
	"attribute_id" uuid NOT NULL,
	"value_text" text,
	"value_number" double precision,
	"value_boolean" boolean,
	"option_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "blank_variant_attribute_values_single_value_check" CHECK (num_nonnulls("value_text", "value_number", "value_boolean", "option_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "supplier_blank_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supplier_id" uuid NOT NULL,
	"blank_variant_id" uuid NOT NULL,
	"supplier_sku" text NOT NULL,
	"external_id" text,
	"active" boolean DEFAULT true NOT NULL,
	"cost_minor" integer NOT NULL,
	"currency" "supplier_blank_variant_currency" NOT NULL,
	"stock_quantity" integer,
	"availability_status" "supplier_blank_variant_availability" DEFAULT 'UNKNOWN' NOT NULL,
	"inventory_policy" text,
	"production_days_min" integer,
	"production_days_max" integer,
	"last_synced_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "supplier_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supplier_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "supplier_member_role" DEFAULT 'MEMBER' NOT NULL,
	"status" "supplier_member_status" DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "supplier_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supplier_id" uuid NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"label" text,
	"recipient_name" text NOT NULL,
	"phone" text,
	"country_code" text NOT NULL,
	"region" text,
	"city" text NOT NULL,
	"postal_code" text NOT NULL,
	"address_line_1" text NOT NULL,
	"address_line_2" text,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "blanks" ADD CONSTRAINT "blanks_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blanks" ADD CONSTRAINT "blanks_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_sets" ADD CONSTRAINT "attribute_sets_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_sets" ADD CONSTRAINT "attribute_sets_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attributes" ADD CONSTRAINT "attributes_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attributes" ADD CONSTRAINT "attributes_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variants" ADD CONSTRAINT "blank_variants_blank_id_blanks_id_fk" FOREIGN KEY ("blank_id") REFERENCES "public"."blanks"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variants" ADD CONSTRAINT "blank_variants_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variants" ADD CONSTRAINT "blank_variants_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_slots" ADD CONSTRAINT "blank_slots_blank_id_blanks_id_fk" FOREIGN KEY ("blank_id") REFERENCES "public"."blanks"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_slots" ADD CONSTRAINT "blank_slots_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_slots" ADD CONSTRAINT "blank_slots_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_addresses" ADD CONSTRAINT "order_addresses_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_addresses" ADD CONSTRAINT "order_addresses_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_addresses" ADD CONSTRAINT "order_addresses_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pins" ADD CONSTRAINT "pins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pins" ADD CONSTRAINT "pins_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pins" ADD CONSTRAINT "pins_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pins" ADD CONSTRAINT "pins_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pins" ADD CONSTRAINT "pins_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_art_placements" ADD CONSTRAINT "product_art_placements_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_art_placements" ADD CONSTRAINT "product_art_placements_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_art_placements" ADD CONSTRAINT "product_art_placements_slot_id_blank_slots_id_fk" FOREIGN KEY ("slot_id") REFERENCES "public"."blank_slots"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_art_placements" ADD CONSTRAINT "product_art_placements_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_art_placements" ADD CONSTRAINT "product_art_placements_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_attribute_sets" ADD CONSTRAINT "blank_attribute_sets_blank_id_blanks_id_fk" FOREIGN KEY ("blank_id") REFERENCES "public"."blanks"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_attribute_sets" ADD CONSTRAINT "blank_attribute_sets_attribute_set_id_attribute_sets_id_fk" FOREIGN KEY ("attribute_set_id") REFERENCES "public"."attribute_sets"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_attribute_sets" ADD CONSTRAINT "blank_attribute_sets_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_attribute_sets" ADD CONSTRAINT "blank_attribute_sets_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_set_attributes" ADD CONSTRAINT "attribute_set_attributes_attribute_set_id_attribute_sets_id_fk" FOREIGN KEY ("attribute_set_id") REFERENCES "public"."attribute_sets"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_set_attributes" ADD CONSTRAINT "attribute_set_attributes_attribute_id_attributes_id_fk" FOREIGN KEY ("attribute_id") REFERENCES "public"."attributes"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_set_attributes" ADD CONSTRAINT "attribute_set_attributes_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_set_attributes" ADD CONSTRAINT "attribute_set_attributes_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_options" ADD CONSTRAINT "attribute_options_attribute_id_attributes_id_fk" FOREIGN KEY ("attribute_id") REFERENCES "public"."attributes"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_options" ADD CONSTRAINT "attribute_options_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "attribute_options" ADD CONSTRAINT "attribute_options_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variant_attribute_values" ADD CONSTRAINT "blank_variant_attribute_values_blank_variant_id_blank_variants_id_fk" FOREIGN KEY ("blank_variant_id") REFERENCES "public"."blank_variants"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variant_attribute_values" ADD CONSTRAINT "blank_variant_attribute_values_attribute_id_attributes_id_fk" FOREIGN KEY ("attribute_id") REFERENCES "public"."attributes"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variant_attribute_values" ADD CONSTRAINT "blank_variant_attribute_values_option_id_attribute_options_id_fk" FOREIGN KEY ("option_id") REFERENCES "public"."attribute_options"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variant_attribute_values" ADD CONSTRAINT "blank_variant_attribute_values_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "blank_variant_attribute_values" ADD CONSTRAINT "blank_variant_attribute_values_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_blank_variants" ADD CONSTRAINT "supplier_blank_variants_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_blank_variants" ADD CONSTRAINT "supplier_blank_variants_blank_variant_id_blank_variants_id_fk" FOREIGN KEY ("blank_variant_id") REFERENCES "public"."blank_variants"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_blank_variants" ADD CONSTRAINT "supplier_blank_variants_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_blank_variants" ADD CONSTRAINT "supplier_blank_variants_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_members" ADD CONSTRAINT "supplier_members_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_members" ADD CONSTRAINT "supplier_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_members" ADD CONSTRAINT "supplier_members_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_members" ADD CONSTRAINT "supplier_members_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_notes" ADD CONSTRAINT "supplier_notes_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_notes" ADD CONSTRAINT "supplier_notes_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "supplier_notes" ADD CONSTRAINT "supplier_notes_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_addresses" ADD CONSTRAINT "user_addresses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_addresses" ADD CONSTRAINT "user_addresses_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_addresses" ADD CONSTRAINT "user_addresses_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "attribute_sets_code_unique_idx" ON "attribute_sets" USING btree ("code");
--> statement-breakpoint
CREATE UNIQUE INDEX "attributes_code_unique_idx" ON "attributes" USING btree ("code");
--> statement-breakpoint
CREATE INDEX "attributes_data_type_idx" ON "attributes" USING btree ("data_type");
--> statement-breakpoint
CREATE INDEX "attributes_filterable_idx" ON "attributes" USING btree ("filterable");
--> statement-breakpoint
CREATE INDEX "suppliers_status_idx" ON "suppliers" USING btree ("status");
--> statement-breakpoint
CREATE UNIQUE INDEX "blank_variants_blank_code_unique_idx" ON "blank_variants" USING btree ("blank_id","code");
--> statement-breakpoint
CREATE INDEX "blank_variants_blank_id_idx" ON "blank_variants" USING btree ("blank_id");
--> statement-breakpoint
CREATE INDEX "blank_variants_status_idx" ON "blank_variants" USING btree ("status");
--> statement-breakpoint
CREATE UNIQUE INDEX "blank_slots_blank_code_unique_idx" ON "blank_slots" USING btree ("blank_id","code");
--> statement-breakpoint
CREATE UNIQUE INDEX "blank_slots_blank_name_unique_idx" ON "blank_slots" USING btree ("blank_id","name");
--> statement-breakpoint
CREATE INDEX "blank_slots_blank_id_idx" ON "blank_slots" USING btree ("blank_id");
--> statement-breakpoint
CREATE INDEX "blank_slots_slot_type_idx" ON "blank_slots" USING btree ("slot_type");
--> statement-breakpoint
CREATE INDEX "blank_slots_display_order_idx" ON "blank_slots" USING btree ("display_order");
--> statement-breakpoint
CREATE UNIQUE INDEX "orders_order_number_unique_idx" ON "orders" USING btree ("order_number");
--> statement-breakpoint
CREATE INDEX "orders_user_id_idx" ON "orders" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "orders_order_status_idx" ON "orders" USING btree ("order_status");
--> statement-breakpoint
CREATE INDEX "orders_payment_status_idx" ON "orders" USING btree ("payment_status");
--> statement-breakpoint
CREATE INDEX "orders_fulfillment_status_idx" ON "orders" USING btree ("fulfillment_status");
--> statement-breakpoint
CREATE UNIQUE INDEX "order_addresses_order_type_unique_idx" ON "order_addresses" USING btree ("order_id","type");
--> statement-breakpoint
CREATE INDEX "order_addresses_order_id_idx" ON "order_addresses" USING btree ("order_id");
--> statement-breakpoint
CREATE INDEX "order_items_order_id_idx" ON "order_items" USING btree ("order_id");
--> statement-breakpoint
CREATE INDEX "order_items_product_id_idx" ON "order_items" USING btree ("product_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "pins_user_art_unique_idx" ON "pins" USING btree ("user_id","art_id") WHERE "art_id" is not null;
--> statement-breakpoint
CREATE UNIQUE INDEX "pins_user_product_unique_idx" ON "pins" USING btree ("user_id","product_id") WHERE "product_id" is not null;
--> statement-breakpoint
CREATE UNIQUE INDEX "pins_user_site_unique_idx" ON "pins" USING btree ("user_id","site_id") WHERE "site_id" is not null;
--> statement-breakpoint
CREATE INDEX "pins_user_id_idx" ON "pins" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "pins_art_id_idx" ON "pins" USING btree ("art_id");
--> statement-breakpoint
CREATE INDEX "pins_product_id_idx" ON "pins" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "pins_site_id_idx" ON "pins" USING btree ("site_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "product_art_placements_product_slot_unique_idx" ON "product_art_placements" USING btree ("product_id","slot_id");
--> statement-breakpoint
CREATE INDEX "product_art_placements_product_id_idx" ON "product_art_placements" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "product_art_placements_art_id_idx" ON "product_art_placements" USING btree ("art_id");
--> statement-breakpoint
CREATE INDEX "product_art_placements_slot_id_idx" ON "product_art_placements" USING btree ("slot_id");
--> statement-breakpoint
CREATE INDEX "product_art_placements_art_slot_idx" ON "product_art_placements" USING btree ("art_id","slot_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "blank_attribute_sets_blank_attribute_set_unique_idx" ON "blank_attribute_sets" USING btree ("blank_id","attribute_set_id");
--> statement-breakpoint
CREATE INDEX "blank_attribute_sets_attribute_set_id_idx" ON "blank_attribute_sets" USING btree ("attribute_set_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "attribute_set_attributes_set_attribute_unique_idx" ON "attribute_set_attributes" USING btree ("attribute_set_id","attribute_id");
--> statement-breakpoint
CREATE INDEX "attribute_set_attributes_attribute_set_id_idx" ON "attribute_set_attributes" USING btree ("attribute_set_id");
--> statement-breakpoint
CREATE INDEX "attribute_set_attributes_attribute_id_idx" ON "attribute_set_attributes" USING btree ("attribute_id");
--> statement-breakpoint
CREATE INDEX "attribute_set_attributes_sort_order_idx" ON "attribute_set_attributes" USING btree ("sort_order");
--> statement-breakpoint
CREATE UNIQUE INDEX "attribute_options_attribute_value_unique_idx" ON "attribute_options" USING btree ("attribute_id","value");
--> statement-breakpoint
CREATE INDEX "attribute_options_attribute_id_idx" ON "attribute_options" USING btree ("attribute_id");
--> statement-breakpoint
CREATE INDEX "attribute_options_sort_order_idx" ON "attribute_options" USING btree ("sort_order");
--> statement-breakpoint
CREATE UNIQUE INDEX "blank_variant_attribute_values_variant_attribute_unique_idx" ON "blank_variant_attribute_values" USING btree ("blank_variant_id","attribute_id") WHERE "option_id" is null;
--> statement-breakpoint
CREATE UNIQUE INDEX "blank_variant_attribute_values_variant_attribute_option_unique_idx" ON "blank_variant_attribute_values" USING btree ("blank_variant_id","attribute_id","option_id") WHERE "option_id" is not null;
--> statement-breakpoint
CREATE INDEX "blank_variant_attribute_values_blank_variant_id_idx" ON "blank_variant_attribute_values" USING btree ("blank_variant_id");
--> statement-breakpoint
CREATE INDEX "blank_variant_attribute_values_attribute_id_idx" ON "blank_variant_attribute_values" USING btree ("attribute_id");
--> statement-breakpoint
CREATE INDEX "blank_variant_attribute_values_option_id_idx" ON "blank_variant_attribute_values" USING btree ("option_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "supplier_blank_variants_supplier_variant_unique_idx" ON "supplier_blank_variants" USING btree ("supplier_id","blank_variant_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "supplier_blank_variants_supplier_sku_unique_idx" ON "supplier_blank_variants" USING btree ("supplier_id","supplier_sku");
--> statement-breakpoint
CREATE INDEX "supplier_blank_variants_supplier_id_idx" ON "supplier_blank_variants" USING btree ("supplier_id");
--> statement-breakpoint
CREATE INDEX "supplier_blank_variants_blank_variant_id_idx" ON "supplier_blank_variants" USING btree ("blank_variant_id");
--> statement-breakpoint
CREATE INDEX "supplier_blank_variants_active_idx" ON "supplier_blank_variants" USING btree ("active");
--> statement-breakpoint
CREATE INDEX "supplier_blank_variants_availability_status_idx" ON "supplier_blank_variants" USING btree ("availability_status");
--> statement-breakpoint
CREATE UNIQUE INDEX "supplier_members_supplier_user_unique_idx" ON "supplier_members" USING btree ("supplier_id","user_id");
--> statement-breakpoint
CREATE INDEX "supplier_members_supplier_id_idx" ON "supplier_members" USING btree ("supplier_id");
--> statement-breakpoint
CREATE INDEX "supplier_members_user_id_idx" ON "supplier_members" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "supplier_members_status_idx" ON "supplier_members" USING btree ("status");
--> statement-breakpoint
CREATE INDEX "supplier_notes_supplier_id_idx" ON "supplier_notes" USING btree ("supplier_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "user_addresses_user_default_unique_idx" ON "user_addresses" USING btree ("user_id") WHERE "is_default" = true;
--> statement-breakpoint
CREATE INDEX "user_addresses_user_id_idx" ON "user_addresses" USING btree ("user_id");
