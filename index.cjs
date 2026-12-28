// Production entry point for Plesk/Passenger.
// The build process generates the actual server at dist/index.cjs.
process.env.NODE_ENV = "production";
const fs = require("node:fs");
const path = require("node:path");
const serverBundle = path.join(__dirname, "dist", "index.cjs");

console.info(
  `[production-entry] index.cjs loaded; node=${process.version}; ` +
    `NODE_ENV=${process.env.NODE_ENV}; PORT=${process.env.PORT || "unset"}; ` +
    `databaseUrl=${process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL ? "present" : "missing"}; ` +
    `cwd=${process.cwd()}`,
);

if (!fs.existsSync(serverBundle)) {
  console.error(
    `[production-entry] Compiled server bundle is missing: ${serverBundle}. ` +
      'Run "pnpm run build" from the application root before restarting Passenger.',
  );
  process.exit(1);
}

try {
  require(serverBundle);
} catch (error) {
  console.error("Unable to start the production server:", error);
  process.exit(1);
}