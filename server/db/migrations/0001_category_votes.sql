-- Votes for coming-soon categories. Same table that `npx drizzle-kit push` creates from schema.ts.
CREATE TABLE IF NOT EXISTS "category_votes" (
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "category" varchar(50) NOT NULL,
  "city" varchar(50) NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  PRIMARY KEY ("user_id", "category", "city")
);

CREATE INDEX IF NOT EXISTS "category_votes_city_cat_idx" ON "category_votes" ("city", "category");
