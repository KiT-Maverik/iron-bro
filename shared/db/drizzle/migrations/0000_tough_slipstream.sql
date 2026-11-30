CREATE TYPE "product_type" AS ENUM ('T-shirt', 'hoodie', 'mug', 'wall art');
CREATE TYPE "offer_type" AS ENUM ('PERMANENT', 'TERMINATABLE', 'TEMPORARY');
CREATE TYPE "offer_executor_scope_type" AS ENUM ('FFA', 'TRUSTED_PARTIES', 'EXECUTOR_UUID');
CREATE TYPE "offer_approval_policy" AS ENUM ('AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES');
CREATE TYPE "offer_freeze_time" AS ENUM ('WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE');
CREATE TYPE "proposition_status" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_name" text NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"email" text NOT NULL,
	"avatar" text,
	"cover_image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:users/display_name/min_length" CHECK (char_length(trim("users"."display_name")) >= 1),
	CONSTRAINT "constraint:users/display_name/max_length" CHECK (char_length(trim("users"."display_name")) <= 100),
	CONSTRAINT "constraint:users/bio/min_length" CHECK (char_length(trim("users"."bio")) >= 0),
	CONSTRAINT "constraint:users/bio/max_length" CHECK (char_length(trim("users"."bio")) <= 1000),
	CONSTRAINT "constraint:users/email/min_length" CHECK (char_length(trim("users"."email")) >= 3),
	CONSTRAINT "constraint:users/email/max_length" CHECK (char_length(trim("users"."email")) <= 320)
);
--> statement-breakpoint
CREATE TABLE "arts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"style" text[] NOT NULL,
	"tags" text[] NOT NULL,
	"preview_url" text NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:arts/title/min_length" CHECK (char_length(trim("arts"."title")) >= 10),
	CONSTRAINT "constraint:arts/title/max_length" CHECK (char_length(trim("arts"."title")) <= 75),
	CONSTRAINT "constraint:arts/description/min_length" CHECK (char_length(trim("arts"."description")) >= 10),
	CONSTRAINT "constraint:arts/description/max_length" CHECK (char_length(trim("arts"."description")) <= 1000),
	CONSTRAINT "constraint:arts/style/min_items" CHECK (cardinality("arts"."style") >= 1),
	CONSTRAINT "constraint:arts/style/max_items" CHECK (cardinality("arts"."style") <= 5),
	CONSTRAINT "constraint:arts/tags/min_items" CHECK (cardinality("arts"."tags") >= 1),
	CONSTRAINT "constraint:arts/tags/max_items" CHECK (cardinality("arts"."tags") <= 10)
);
--> statement-breakpoint
CREATE TABLE "artists" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "artists_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "publishers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "publishers_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"art_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"product_type" "product_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:products/title/min_length" CHECK (char_length(trim("products"."title")) >= 1),
	CONSTRAINT "constraint:products/title/max_length" CHECK (char_length(trim("products"."title")) <= 100),
	CONSTRAINT "constraint:products/description/min_length" CHECK (char_length(trim("products"."description")) >= 1),
	CONSTRAINT "constraint:products/description/max_length" CHECK (char_length(trim("products"."description")) <= 1000),
	CONSTRAINT "constraint:products/product_type/enum" CHECK ("products"."product_type" IN ('T-shirt', 'hoodie', 'mug', 'wall art'))
);
--> statement-breakpoint
CREATE TABLE "offers" (
	"offer_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"art_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"type" "offer_type" NOT NULL,
	"executor_scope_type" "offer_executor_scope_type" NOT NULL,
	"approval_policy" "offer_approval_policy" NOT NULL,
	"freeze_time" "offer_freeze_time" NOT NULL,
	"valid_from" timestamp,
	"valid_to" timestamp,
	"exclusive" boolean DEFAULT false NOT NULL,
	"sealed" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:offers/title/min_length" CHECK (char_length(trim("offers"."title")) >= 1),
	CONSTRAINT "constraint:offers/title/max_length" CHECK (char_length(trim("offers"."title")) <= 100),
	CONSTRAINT "constraint:offers/description/min_length" CHECK (char_length(trim("offers"."description")) >= 1),
	CONSTRAINT "constraint:offers/description/max_length" CHECK (char_length(trim("offers"."description")) <= 1000),
	CONSTRAINT "constraint:offers/type/enum" CHECK ("offers"."type" IN ('PERMANENT', 'TERMINATABLE', 'TEMPORARY')),
	CONSTRAINT "constraint:offers/executor_scope_type/enum" CHECK ("offers"."executor_scope_type" IN ('FFA', 'TRUSTED_PARTIES', 'EXECUTOR_UUID')),
	CONSTRAINT "constraint:offers/approval_policy/enum" CHECK ("offers"."approval_policy" IN ('AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES')),
	CONSTRAINT "constraint:offers/freeze_time/enum" CHECK ("offers"."freeze_time" IN ('WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE'))
);
--> statement-breakpoint
CREATE TABLE "art_likes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"art_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_likes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_credential_records" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"password_hash" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"refresh_token_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"rotated_at" timestamp with time zone,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "propositions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offer_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"pages" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"arts" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"products" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" "proposition_status" DEFAULT 'DRAFT' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:propositions/status/enum" CHECK ("propositions"."status" IN ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'))
);
--> statement-breakpoint
CREATE TABLE "proposition_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proposition_id" uuid NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:proposition_notes/message/min_length" CHECK (char_length(trim("proposition_notes"."message")) >= 1),
	CONSTRAINT "constraint:proposition_notes/message/max_length" CHECK (char_length(trim("proposition_notes"."message")) <= 5000)
);
--> statement-breakpoint
ALTER TABLE "arts" ADD CONSTRAINT "arts_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arts" ADD CONSTRAINT "arts_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arts" ADD CONSTRAINT "arts_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arts" ADD CONSTRAINT "arts_modified_by_id_users_id_fk" FOREIGN KEY ("modified_by_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artists" ADD CONSTRAINT "artists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "publishers" ADD CONSTRAINT "publishers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "art_likes" ADD CONSTRAINT "art_likes_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "art_likes" ADD CONSTRAINT "art_likes_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_likes" ADD CONSTRAINT "product_likes_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_likes" ADD CONSTRAINT "product_likes_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_credential_records" ADD CONSTRAINT "user_credential_records_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_offer_id_offers_offer_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offers"("offer_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposition_notes" ADD CONSTRAINT "proposition_notes_proposition_id_propositions_id_fk" FOREIGN KEY ("proposition_id") REFERENCES "public"."propositions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique_idx" ON "users" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "arts_author_id_idx" ON "arts" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "arts_owner_id_idx" ON "arts" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "arts_created_by_id_idx" ON "arts" USING btree ("created_by_id");--> statement-breakpoint
CREATE INDEX "arts_modified_by_id_idx" ON "arts" USING btree ("modified_by_id");--> statement-breakpoint
CREATE INDEX "products_art_id_idx" ON "products" USING btree ("art_id");--> statement-breakpoint
CREATE INDEX "offers_art_id_idx" ON "offers" USING btree ("art_id");--> statement-breakpoint
CREATE UNIQUE INDEX "art_likes_user_art_unique_idx" ON "art_likes" USING btree ("created_by_id","art_id");--> statement-breakpoint
CREATE INDEX "art_likes_art_id_idx" ON "art_likes" USING btree ("art_id");--> statement-breakpoint
CREATE INDEX "art_likes_created_by_id_idx" ON "art_likes" USING btree ("created_by_id");--> statement-breakpoint
CREATE UNIQUE INDEX "product_likes_user_product_unique_idx" ON "product_likes" USING btree ("created_by_id","product_id");--> statement-breakpoint
CREATE INDEX "product_likes_product_id_idx" ON "product_likes" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "product_likes_created_by_id_idx" ON "product_likes" USING btree ("created_by_id");--> statement-breakpoint
CREATE INDEX "auth_sessions_user_id_idx" ON "auth_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "auth_sessions_expires_at_idx" ON "auth_sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "auth_sessions_refresh_token_hash_unique_idx" ON "auth_sessions" USING btree ("refresh_token_hash");--> statement-breakpoint
CREATE INDEX "propositions_offer_id_idx" ON "propositions" USING btree ("offer_id");--> statement-breakpoint
CREATE INDEX "propositions_author_id_idx" ON "propositions" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "propositions_status_idx" ON "propositions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "proposition_notes_proposition_id_idx" ON "proposition_notes" USING btree ("proposition_id");--> statement-breakpoint
CREATE MATERIALIZED VIEW "public"."art_likes_count" AS (select "art_id", count("id") as "likes_count" from "art_likes" group by "art_likes"."art_id");--> statement-breakpoint
CREATE MATERIALIZED VIEW "public"."product_likes_count" AS (select "product_id", count("id") as "likes_count" from "product_likes" group by "product_likes"."product_id");
