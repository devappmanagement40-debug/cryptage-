export type DatabaseConfig = {
  connectionString: string;
  ssl?: { rejectUnauthorized: false };
};

export function getDatabaseConfig(
  env: NodeJS.ProcessEnv = process.env,
): DatabaseConfig {
  const databaseUrl = env.SUPABASE_DATABASE_URL?.trim();

  if (!databaseUrl) {
    throw new Error(
      "SUPABASE_DATABASE_URL is required for the shared application database; refusing to fall back to DATABASE_URL.",
    );
  }

  return {
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
  };
}
