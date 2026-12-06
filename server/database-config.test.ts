import assert from "node:assert/strict";
import test from "node:test";
import { getDatabaseConfig } from "./database-config";

test("requires the shared database secret instead of falling back to Replit DATABASE_URL", () => {
  assert.throws(
    () => getDatabaseConfig({ DATABASE_URL: "postgres://replit.invalid/dev" }),
    /SUPABASE_DATABASE_URL is required/,
  );
});

test("uses the shared database secret and ignores DATABASE_URL", () => {
  const config = getDatabaseConfig({
    SUPABASE_DATABASE_URL: "postgres://shared.invalid/neondb",
    DATABASE_URL: "postgres://replit.invalid/dev",
  });

  assert.equal(config.connectionString, "postgres://shared.invalid/neondb");
  assert.deepEqual(config.ssl, { rejectUnauthorized: false });
});

test("rejects a blank shared database secret", () => {
  assert.throws(
    () => getDatabaseConfig({ SUPABASE_DATABASE_URL: "   " }),
    /SUPABASE_DATABASE_URL is required/,
  );
});
