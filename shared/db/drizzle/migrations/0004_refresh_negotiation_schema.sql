DO $$
BEGIN
	IF EXISTS (SELECT 1 FROM "proposition_notes" LIMIT 1)
		OR EXISTS (SELECT 1 FROM "propositions" LIMIT 1)
		OR EXISTS (SELECT 1 FROM "offers" LIMIT 1) THEN
		RAISE EXCEPTION 'Migration 0004_refresh_negotiation_schema requires empty offers/propositions/proposition_notes tables';
	END IF;
END $$;--> statement-breakpoint
DROP TABLE "proposition_notes";--> statement-breakpoint
DROP TABLE "propositions";--> statement-breakpoint
DROP TABLE "offers";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."proposition_status";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."offer_type";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."offer_executor_scope_type";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."offer_approval_policy";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."offer_freeze_time";--> statement-breakpoint
CREATE TABLE "sites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"publisher_id" uuid NOT NULL,
	"name" text NOT NULL,
	"domain" text NOT NULL,
	"status" text DEFAULT 'PENDING_VERIFICATION' NOT NULL,
	"verified_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:sites/name/min_length" CHECK (char_length(trim("sites"."name")) >= 1),
	CONSTRAINT "constraint:sites/name/max_length" CHECK (char_length(trim("sites"."name")) <= 100),
	CONSTRAINT "constraint:sites/domain/min_length" CHECK (char_length(trim("sites"."domain")) >= 1),
	CONSTRAINT "constraint:sites/domain/max_length" CHECK (char_length(trim("sites"."domain")) <= 253),
	CONSTRAINT "constraint:sites/domain/regex" CHECK (trim("sites"."domain") ~ '^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$'),
	CONSTRAINT "constraint:sites/status/enum" CHECK ("sites"."status" IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'ARCHIVED'))
);--> statement-breakpoint
CREATE TABLE "offers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artist_id" uuid,
	"publisher_id" uuid,
	"art_id" uuid,
	"site_id" uuid,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"currency" text,
	"artist_reward_percent_min" double precision,
	"artist_reward_percent_max" double precision,
	"artist_fee_per_sale_minor_min" integer,
	"artist_fee_per_sale_minor_max" integer,
	"publisher_reward_percent_min" double precision,
	"publisher_reward_percent_max" double precision,
	"publisher_fee_per_sale_minor_min" integer,
	"publisher_fee_per_sale_minor_max" integer,
	"valid_from_min" timestamp,
	"valid_from_max" timestamp,
	"valid_to_min" timestamp,
	"valid_to_max" timestamp,
	"exclusive" boolean,
	"publisher_republishing" boolean,
	"publisher_edit_seo_pages_after_signing" boolean,
	"artist_approval_policy" text,
	"publisher_approval_policy" text,
	"artist_can_terminate_early" boolean,
	"artist_can_request_termination" boolean,
	"publisher_can_terminate_early" boolean,
	"publisher_can_request_termination" boolean,
	"artist_freeze_time" text,
	"artist_freeze_time_date" timestamp,
	"publisher_freeze_time" text,
	"publisher_freeze_time_date" timestamp,
	"artist_message" text,
	"publisher_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "offers_single_owner_side_check" CHECK ((
		"offers"."artist_id" is not null
		and "offers"."art_id" is not null
		and "offers"."publisher_id" is null
		and "offers"."site_id" is null
	) or (
		"offers"."publisher_id" is not null
		and "offers"."site_id" is not null
		and "offers"."artist_id" is null
		and "offers"."art_id" is null
	)),
	CONSTRAINT "offers_artist_reward_percent_min_check" CHECK ("offers"."artist_reward_percent_min" is null or ("offers"."artist_reward_percent_min" >= 0 and "offers"."artist_reward_percent_min" <= 100)),
	CONSTRAINT "offers_artist_reward_percent_max_check" CHECK ("offers"."artist_reward_percent_max" is null or ("offers"."artist_reward_percent_max" >= 0 and "offers"."artist_reward_percent_max" <= 100)),
	CONSTRAINT "offers_artist_reward_percent_range_check" CHECK ("offers"."artist_reward_percent_min" is null or "offers"."artist_reward_percent_max" is null or "offers"."artist_reward_percent_min" <= "offers"."artist_reward_percent_max"),
	CONSTRAINT "offers_publisher_reward_percent_min_check" CHECK ("offers"."publisher_reward_percent_min" is null or ("offers"."publisher_reward_percent_min" >= 0 and "offers"."publisher_reward_percent_min" <= 100)),
	CONSTRAINT "offers_publisher_reward_percent_max_check" CHECK ("offers"."publisher_reward_percent_max" is null or ("offers"."publisher_reward_percent_max" >= 0 and "offers"."publisher_reward_percent_max" <= 100)),
	CONSTRAINT "offers_publisher_reward_percent_range_check" CHECK ("offers"."publisher_reward_percent_min" is null or "offers"."publisher_reward_percent_max" is null or "offers"."publisher_reward_percent_min" <= "offers"."publisher_reward_percent_max"),
	CONSTRAINT "offers_artist_fee_per_sale_min_check" CHECK ("offers"."artist_fee_per_sale_minor_min" is null or "offers"."artist_fee_per_sale_minor_min" >= 0),
	CONSTRAINT "offers_artist_fee_per_sale_max_check" CHECK ("offers"."artist_fee_per_sale_minor_max" is null or "offers"."artist_fee_per_sale_minor_max" >= 0),
	CONSTRAINT "offers_artist_fee_per_sale_range_check" CHECK ("offers"."artist_fee_per_sale_minor_min" is null or "offers"."artist_fee_per_sale_minor_max" is null or "offers"."artist_fee_per_sale_minor_min" <= "offers"."artist_fee_per_sale_minor_max"),
	CONSTRAINT "offers_publisher_fee_per_sale_min_check" CHECK ("offers"."publisher_fee_per_sale_minor_min" is null or "offers"."publisher_fee_per_sale_minor_min" >= 0),
	CONSTRAINT "offers_publisher_fee_per_sale_max_check" CHECK ("offers"."publisher_fee_per_sale_minor_max" is null or "offers"."publisher_fee_per_sale_minor_max" >= 0),
	CONSTRAINT "offers_publisher_fee_per_sale_range_check" CHECK ("offers"."publisher_fee_per_sale_minor_min" is null or "offers"."publisher_fee_per_sale_minor_max" is null or "offers"."publisher_fee_per_sale_minor_min" <= "offers"."publisher_fee_per_sale_minor_max"),
	CONSTRAINT "offers_valid_from_range_check" CHECK ("offers"."valid_from_min" is null or "offers"."valid_from_max" is null or "offers"."valid_from_min" <= "offers"."valid_from_max"),
	CONSTRAINT "offers_valid_to_range_check" CHECK ("offers"."valid_to_min" is null or "offers"."valid_to_max" is null or "offers"."valid_to_min" <= "offers"."valid_to_max"),
	CONSTRAINT "offers_fee_currency_check" CHECK ((
		(
			"offers"."artist_fee_per_sale_minor_min" is null
			and "offers"."artist_fee_per_sale_minor_max" is null
			and "offers"."publisher_fee_per_sale_minor_min" is null
			and "offers"."publisher_fee_per_sale_minor_max" is null
		) or "offers"."currency" is not null
	))
);--> statement-breakpoint
CREATE TABLE "propositions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offer_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"artist_id" uuid NOT NULL,
	"publisher_id" uuid NOT NULL,
	"art_id" uuid NOT NULL,
	"site_id" uuid NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"note" text,
	"currency" text,
	"artist_reward_percent" double precision,
	"artist_fee_per_sale_minor" integer,
	"publisher_reward_percent" double precision,
	"publisher_fee_per_sale_minor" integer,
	"valid_from" timestamp,
	"valid_to" timestamp,
	"exclusive" boolean DEFAULT false NOT NULL,
	"publisher_republishing" boolean DEFAULT false NOT NULL,
	"publisher_edit_seo_pages_after_signing" boolean DEFAULT false NOT NULL,
	"artist_approval_policy" text,
	"publisher_approval_policy" text,
	"artist_can_terminate_early" boolean DEFAULT false NOT NULL,
	"artist_can_request_termination" boolean DEFAULT false NOT NULL,
	"publisher_can_terminate_early" boolean DEFAULT false NOT NULL,
	"publisher_can_request_termination" boolean DEFAULT false NOT NULL,
	"artist_freeze_time" text,
	"artist_freeze_time_date" timestamp,
	"publisher_freeze_time" text,
	"publisher_freeze_time_date" timestamp,
	"artist_message" text,
	"publisher_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "propositions_artist_reward_percent_check" CHECK ("propositions"."artist_reward_percent" is null or ("propositions"."artist_reward_percent" >= 0 and "propositions"."artist_reward_percent" <= 100)),
	CONSTRAINT "propositions_publisher_reward_percent_check" CHECK ("propositions"."publisher_reward_percent" is null or ("propositions"."publisher_reward_percent" >= 0 and "propositions"."publisher_reward_percent" <= 100)),
	CONSTRAINT "propositions_artist_fee_per_sale_check" CHECK ("propositions"."artist_fee_per_sale_minor" is null or "propositions"."artist_fee_per_sale_minor" >= 0),
	CONSTRAINT "propositions_publisher_fee_per_sale_check" CHECK ("propositions"."publisher_fee_per_sale_minor" is null or "propositions"."publisher_fee_per_sale_minor" >= 0),
	CONSTRAINT "propositions_validity_check" CHECK ("propositions"."valid_from" is null or "propositions"."valid_to" is null or "propositions"."valid_from" <= "propositions"."valid_to"),
	CONSTRAINT "propositions_fee_currency_check" CHECK ((
		("propositions"."artist_fee_per_sale_minor" is null and "propositions"."publisher_fee_per_sale_minor" is null)
		or "propositions"."currency" is not null
	))
);--> statement-breakpoint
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
);--> statement-breakpoint
CREATE TABLE "contracts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offer_id" uuid NOT NULL,
	"artist_id" uuid NOT NULL,
	"publisher_id" uuid NOT NULL,
	"art_id" uuid NOT NULL,
	"site_id" uuid NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"currency" text,
	"artist_reward_percent" double precision,
	"artist_fee_per_sale_minor" integer,
	"publisher_reward_percent" double precision,
	"publisher_fee_per_sale_minor" integer,
	"valid_from" timestamp,
	"valid_to" timestamp,
	"exclusive" boolean DEFAULT false NOT NULL,
	"publisher_republishing" boolean DEFAULT false NOT NULL,
	"publisher_edit_seo_pages_after_signing" boolean DEFAULT false NOT NULL,
	"artist_approval_policy" text,
	"publisher_approval_policy" text,
	"artist_can_terminate_early" boolean DEFAULT false NOT NULL,
	"artist_can_request_termination" boolean DEFAULT false NOT NULL,
	"publisher_can_terminate_early" boolean DEFAULT false NOT NULL,
	"publisher_can_request_termination" boolean DEFAULT false NOT NULL,
	"artist_freeze_time" text,
	"artist_freeze_time_date" timestamp,
	"publisher_freeze_time" text,
	"publisher_freeze_time_date" timestamp,
	"artist_message" text,
	"publisher_message" text,
	"signed_at" timestamp DEFAULT now() NOT NULL,
	"terminated_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by_id" uuid NOT NULL,
	"modified_at" timestamp DEFAULT now() NOT NULL,
	"modified_by_id" uuid NOT NULL,
	CONSTRAINT "constraint:contracts/status/enum" CHECK ("contracts"."status" IN ('ACTIVE', 'TERMINATED', 'EXPIRED', 'CANCELLED')),
	CONSTRAINT "constraint:contracts/currency/enum" CHECK ("contracts"."currency" IN ('USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'UAH')),
	CONSTRAINT "constraint:contracts/artist_approval_policy/enum" CHECK ("contracts"."artist_approval_policy" IN ('AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES')),
	CONSTRAINT "constraint:contracts/publisher_approval_policy/enum" CHECK ("contracts"."publisher_approval_policy" IN ('AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES')),
	CONSTRAINT "constraint:contracts/artist_freeze_time/enum" CHECK ("contracts"."artist_freeze_time" IN ('WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE')),
	CONSTRAINT "constraint:contracts/publisher_freeze_time/enum" CHECK ("contracts"."publisher_freeze_time" IN ('WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE')),
	CONSTRAINT "constraint:contracts/artist_message/min_length" CHECK (char_length(trim("contracts"."artist_message")) >= 0),
	CONSTRAINT "constraint:contracts/artist_message/max_length" CHECK (char_length(trim("contracts"."artist_message")) <= 5000),
	CONSTRAINT "constraint:contracts/publisher_message/min_length" CHECK (char_length(trim("contracts"."publisher_message")) >= 0),
	CONSTRAINT "constraint:contracts/publisher_message/max_length" CHECK (char_length(trim("contracts"."publisher_message")) <= 5000),
	CONSTRAINT "contracts_artist_reward_percent_check" CHECK ("contracts"."artist_reward_percent" is null or ("contracts"."artist_reward_percent" >= 0 and "contracts"."artist_reward_percent" <= 100)),
	CONSTRAINT "contracts_publisher_reward_percent_check" CHECK ("contracts"."publisher_reward_percent" is null or ("contracts"."publisher_reward_percent" >= 0 and "contracts"."publisher_reward_percent" <= 100)),
	CONSTRAINT "contracts_artist_fee_per_sale_check" CHECK ("contracts"."artist_fee_per_sale_minor" is null or "contracts"."artist_fee_per_sale_minor" >= 0),
	CONSTRAINT "contracts_publisher_fee_per_sale_check" CHECK ("contracts"."publisher_fee_per_sale_minor" is null or "contracts"."publisher_fee_per_sale_minor" >= 0),
	CONSTRAINT "contracts_validity_check" CHECK ("contracts"."valid_from" is null or "contracts"."valid_to" is null or "contracts"."valid_from" <= "contracts"."valid_to"),
	CONSTRAINT "contracts_fee_currency_check" CHECK ((
		("contracts"."artist_fee_per_sale_minor" is null and "contracts"."publisher_fee_per_sale_minor" is null)
		or "contracts"."currency" is not null
	))
);--> statement-breakpoint
ALTER TABLE "sites" ADD CONSTRAINT "sites_publisher_id_publishers_id_fk" FOREIGN KEY ("publisher_id") REFERENCES "public"."publishers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_publisher_id_publishers_id_fk" FOREIGN KEY ("publisher_id") REFERENCES "public"."publishers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_offer_id_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_publisher_id_publishers_id_fk" FOREIGN KEY ("publisher_id") REFERENCES "public"."publishers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposition_notes" ADD CONSTRAINT "proposition_notes_proposition_id_propositions_id_fk" FOREIGN KEY ("proposition_id") REFERENCES "public"."propositions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_offer_id_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_publisher_id_publishers_id_fk" FOREIGN KEY ("publisher_id") REFERENCES "public"."publishers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_art_id_arts_id_fk" FOREIGN KEY ("art_id") REFERENCES "public"."arts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "sites_domain_unique_idx" ON "sites" USING btree ("domain");--> statement-breakpoint
CREATE INDEX "sites_publisher_id_idx" ON "sites" USING btree ("publisher_id");--> statement-breakpoint
CREATE INDEX "sites_status_idx" ON "sites" USING btree ("status");--> statement-breakpoint
CREATE INDEX "offers_artist_id_idx" ON "offers" USING btree ("artist_id");--> statement-breakpoint
CREATE INDEX "offers_publisher_id_idx" ON "offers" USING btree ("publisher_id");--> statement-breakpoint
CREATE INDEX "offers_art_id_idx" ON "offers" USING btree ("art_id");--> statement-breakpoint
CREATE INDEX "offers_site_id_idx" ON "offers" USING btree ("site_id");--> statement-breakpoint
CREATE INDEX "offers_published_idx" ON "offers" USING btree ("published");--> statement-breakpoint
CREATE UNIQUE INDEX "propositions_offer_author_pending_unique_idx" ON "propositions" USING btree ("offer_id","author_id") WHERE "propositions"."status" = 'PENDING';--> statement-breakpoint
CREATE INDEX "propositions_offer_id_idx" ON "propositions" USING btree ("offer_id");--> statement-breakpoint
CREATE INDEX "propositions_author_id_idx" ON "propositions" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "propositions_artist_id_idx" ON "propositions" USING btree ("artist_id");--> statement-breakpoint
CREATE INDEX "propositions_publisher_id_idx" ON "propositions" USING btree ("publisher_id");--> statement-breakpoint
CREATE INDEX "propositions_art_id_idx" ON "propositions" USING btree ("art_id");--> statement-breakpoint
CREATE INDEX "propositions_site_id_idx" ON "propositions" USING btree ("site_id");--> statement-breakpoint
CREATE INDEX "propositions_status_idx" ON "propositions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "proposition_notes_proposition_id_idx" ON "proposition_notes" USING btree ("proposition_id");--> statement-breakpoint
CREATE UNIQUE INDEX "contracts_active_site_art_unique_idx" ON "contracts" USING btree ("site_id","art_id") WHERE "contracts"."status" = 'ACTIVE' and "contracts"."terminated_at" is null;--> statement-breakpoint
CREATE INDEX "contracts_offer_id_idx" ON "contracts" USING btree ("offer_id");--> statement-breakpoint
CREATE INDEX "contracts_artist_id_idx" ON "contracts" USING btree ("artist_id");--> statement-breakpoint
CREATE INDEX "contracts_publisher_id_idx" ON "contracts" USING btree ("publisher_id");--> statement-breakpoint
CREATE INDEX "contracts_art_id_idx" ON "contracts" USING btree ("art_id");--> statement-breakpoint
CREATE INDEX "contracts_site_id_idx" ON "contracts" USING btree ("site_id");--> statement-breakpoint
CREATE INDEX "contracts_status_idx" ON "contracts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "contracts_site_art_idx" ON "contracts" USING btree ("site_id","art_id");
