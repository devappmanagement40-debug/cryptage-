CREATE TABLE IF NOT EXISTS "user_auth_providers" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "provider" text NOT NULL,
  "provider_user_id" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_auth_providers_provider_subject_unique"
  ON "user_auth_providers" ("provider", "provider_user_id");

CREATE UNIQUE INDEX IF NOT EXISTS "user_auth_providers_provider_user_unique"
  ON "user_auth_providers" ("provider", "user_id");
