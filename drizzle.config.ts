import { defineConfig } from "drizzle-kit";
import { getDatabaseConfig } from "./server/database-config";

const database = getDatabaseConfig();

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  // The session store is managed by connect-pg-simple and intentionally
  // has no matching table in shared/schema.ts.
  // Preserve the retired wheel's historical table; do not let push infer a rename.
  tablesFilter: ["*", "!session", "!spin_wheel_requests"],
  dbCredentials: {
    url: database.connectionString,
    ssl: database.ssl,
  },
});
