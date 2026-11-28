import fs from "node:fs/promises";
import path from "node:path";
import pg, { type PoolClient } from "pg";
import { getDatabaseConfig } from "./database-config";
import {
  createCustomerDataBlindIndex,
  decryptCustomerValue,
  encryptCustomerBuffer,
  encryptCustomerValue,
  isEncryptedCustomerValue,
  parseCustomerDataKey,
} from "./customer-data-crypto";

const migrationPool = new pg.Pool({
  ...getDatabaseConfig(),
  max: 1,
  connectionTimeoutMillis: 15_000,
  idleTimeoutMillis: 30_000,
  query_timeout: 0,
  statement_timeout: 0,
});

type CustomerField = { column: string; context: string };
type TableSpec = { table: string; fields: CustomerField[]; optional?: boolean };

const TABLE_SPECS: TableSpec[] = [
  {
    table: "withdrawal_wallets",
    fields: [
      { column: "account_name", context: "withdrawalWallets.accountName" },
      { column: "account_number", context: "withdrawalWallets.accountNumber" },
    ],
  },
  {
    table: "deposits",
    fields: [
      { column: "account_name", context: "deposits.accountName" },
      { column: "account_number", context: "deposits.accountNumber" },
      { column: "screenshot", context: "deposits.screenshot" },
      { column: "payment_message", context: "deposits.paymentMessage" },
    ],
  },
  {
    table: "share_reports",
    fields: [
      { column: "share_link", context: "shareReports.shareLink" },
      { column: "proof_image", context: "shareReports.proofImage" },
    ],
  },
  {
    table: "withdrawal_proofs",
    fields: [
      { column: "proof_image", context: "withdrawalProofs.proofImage" },
      { column: "proof_image_2", context: "withdrawalProofs.proofImage2" },
      { column: "message", context: "withdrawalProofs.message" },
    ],
  },
  {
    table: "support_chat_messages",
    fields: [
      { column: "message", context: "supportChatMessages.message" },
      { column: "attachment_name", context: "supportChatMessages.attachmentName" },
    ],
  },
  {
    table: "withdrawals",
    fields: [
      { column: "account_name", context: "withdrawals.accountName" },
      { column: "account_number", context: "withdrawals.accountNumber" },
    ],
  },
  {
    table: "transactions",
    fields: [{ column: "description", context: "transactions.description" }],
  },
  {
    table: "admin_audit_log",
    fields: [{ column: "details", context: "adminAuditLog.details" }],
  },
  {
    table: "webhook_logs",
    optional: true,
    fields: [
      { column: "headers", context: "webhookLogs.headers" },
      { column: "body", context: "webhookLogs.body" },
    ],
  },
];

const BATCH_SIZE = 200;

function encryptIfNeeded(value: unknown, context: string): unknown {
  if (typeof value !== "string" || value === "" || isEncryptedCustomerValue(value)) {
    return value;
  }
  return encryptCustomerValue(value, context);
}

function plaintextCountExpression(column: string): string {
  return `COUNT(*) FILTER (WHERE "${column}" IS NOT NULL AND "${column}" <> '' AND "${column}" NOT LIKE 'customer-data:v1:%')`;
}

async function tableExists(client: PoolClient, table: string): Promise<boolean> {
  const result = await client.query({
    text: "SELECT to_regclass($1) IS NOT NULL AS present",
    values: [`public.${table}`],
  });
  return Boolean(result.rows[0]?.present);
}

async function countPlaintextRows(
  client: PoolClient,
  table: string,
  fields: CustomerField[],
): Promise<number> {
  const expressions = fields.map(({ column }) =>
    `${plaintextCountExpression(column)} AS "${column}"`,
  ).join(", ");
  const result = await client.query({
    text: `SELECT ${expressions} FROM "${table}"`,
  });
  return fields.reduce((sum, field) => sum + Number(result.rows[0]?.[field.column] ?? 0), 0);
}

async function dryRun(client: PoolClient, filesDir: string): Promise<void> {
  const userFields = [
    { column: "full_name", context: "users.fullName" },
    { column: "email", context: "users.email" },
    { column: "phone", context: "users.phone" },
    { column: "telegram", context: "users.telegram" },
  ];
  let usersCount = 0;
  if (await tableExists(client, "users")) {
    usersCount = await countPlaintextRows(client, "users", userFields);
  }
  console.log(`users: ${usersCount} non-empty personal fields need encryption`);

  for (const spec of TABLE_SPECS) {
    if (!(await tableExists(client, spec.table))) {
      if (spec.optional) {
        console.log(`${spec.table}: table absent, no records to migrate`);
        continue;
      }
      throw new Error(`Required table "${spec.table}" is missing; no changes were made.`);
    }
    console.log(
      `${spec.table}: ${await countPlaintextRows(client, spec.table, spec.fields)} non-empty fields need encryption`,
    );
  }

  const fileCount = await countPlaintextFiles(filesDir);
  console.log(`support-chat files: ${fileCount} files need encryption`);
}

async function countPlaintextFiles(directory: string): Promise<number> {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return 0;
    throw error;
  }

  let count = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !/^support-[a-f0-9]{32}\.(?:jpg|png|webp|gif|mp4|webm|pdf)$/i.test(entry.name)) {
      continue;
    }
    const contents = await fs.readFile(path.join(directory, entry.name));
    if (!isEncryptedCustomerValue(contents.toString("utf8"))) count += 1;
  }
  return count;
}

async function migrateUsers(client: PoolClient): Promise<number> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS customer_data_lookups (
      user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      email_hash text,
      phone_hash text,
      country text NOT NULL
    )
  `);

  let lastId = 0;
  let changedRows = 0;
  const seenPhoneCountry = new Set<string>();
  while (true) {
    const result = await client.query({
      text: `SELECT id, full_name, email, phone, country, telegram
       FROM users WHERE id > $1 ORDER BY id LIMIT $2 FOR UPDATE`,
      values: [lastId, BATCH_SIZE],
    });
    if (result.rows.length === 0) break;

    for (const row of result.rows) {
      const email = typeof row.email === "string" && isEncryptedCustomerValue(row.email)
        ? decryptCustomerValue(row.email, "users.email") as string
        : row.email;
      const phone = typeof row.phone === "string" && isEncryptedCustomerValue(row.phone)
        ? decryptCustomerValue(row.phone, "users.phone") as string
        : row.phone;
      const emailLookupHash = createCustomerDataBlindIndex(
        typeof email === "string" ? email.trim().toLowerCase() : email,
        "users.email",
      );
      const phoneLookupHash = createCustomerDataBlindIndex(phone, "users.phone");

      if (phoneLookupHash) {
        const uniquenessKey = `${row.country}\u0000${phoneLookupHash}`;
        if (seenPhoneCountry.has(uniquenessKey)) {
          throw new Error("Duplicate normalized phone numbers found; migration stopped without committing.");
        }
        seenPhoneCountry.add(uniquenessKey);
      }

      const encryptedFields = [
        encryptIfNeeded(row.full_name, "users.fullName"),
        encryptIfNeeded(row.email, "users.email"),
        encryptIfNeeded(row.phone, "users.phone"),
        encryptIfNeeded(row.telegram, "users.telegram"),
      ];
      const needsEncryption = encryptedFields.some((value, index) =>
        value !== [row.full_name, row.email, row.phone, row.telegram][index],
      );
      if (needsEncryption) {
        await client.query({
          text: `UPDATE users SET full_name = $1, email = $2, phone = $3, telegram = $4
             WHERE id = $5`,
          values: [...encryptedFields, row.id],
        });
        changedRows += 1;
      }
      await client.query({
        text: `INSERT INTO customer_data_lookups (user_id, email_hash, phone_hash, country)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id) DO UPDATE
           SET email_hash = EXCLUDED.email_hash,
               phone_hash = EXCLUDED.phone_hash,
               country = EXCLUDED.country`,
        values: [row.id, emailLookupHash, phoneLookupHash, row.country],
      });
      lastId = Number(row.id);
    }
  }

  await client.query({
    text: "CREATE INDEX IF NOT EXISTS customer_data_lookups_email_hash_idx ON customer_data_lookups (email_hash) WHERE email_hash IS NOT NULL",
  });
  await client.query({
    text: "CREATE UNIQUE INDEX IF NOT EXISTS customer_data_lookups_phone_country_unique ON customer_data_lookups (phone_hash, country) WHERE phone_hash IS NOT NULL",
  });
  await client.query("DROP INDEX IF EXISTS users_phone_country_nonempty_unique");
  return changedRows;
}

async function migrateTable(
  client: PoolClient,
  spec: TableSpec,
): Promise<number> {
  let lastId = 0;
  let changedRows = 0;
  const columns = spec.fields.map((field) => `"${field.column}"`).join(", ");
  while (true) {
    const result = await client.query({
      text: `SELECT id, ${columns} FROM "${spec.table}" WHERE id > $1 ORDER BY id LIMIT $2 FOR UPDATE`,
      values: [lastId, BATCH_SIZE],
    });
    if (result.rows.length === 0) break;

    for (const row of result.rows) {
      const values: unknown[] = [];
      const assignments: string[] = [];
      for (const field of spec.fields) {
        const encrypted = encryptIfNeeded(row[field.column], field.context);
        if (encrypted !== row[field.column]) {
          values.push(encrypted);
          assignments.push(`"${field.column}" = $${values.length}`);
        }
      }
      if (assignments.length > 0) {
        values.push(row.id);
        await client.query({
          text: `UPDATE "${spec.table}" SET ${assignments.join(", ")} WHERE id = $${values.length}`,
          values,
        });
        changedRows += 1;
      }
      lastId = Number(row.id);
    }
  }
  return changedRows;
}

async function migrateSupportFiles(directory: string): Promise<number> {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return 0;
    throw error;
  }

  let changedFiles = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !/^support-[a-f0-9]{32}\.(?:jpg|png|webp|gif|mp4|webm|pdf)$/i.test(entry.name)) {
      continue;
    }
    const filePath = path.join(directory, entry.name);
    const contents = await fs.readFile(filePath);
    if (isEncryptedCustomerValue(contents.toString("utf8"))) continue;

    const encrypted = encryptCustomerBuffer(contents, `supportChatAttachments:${entry.name}`);
    const temporaryPath = `${filePath}.encrypting`;
    try {
      await fs.writeFile(temporaryPath, encrypted, { mode: 0o600 });
      await fs.rename(temporaryPath, filePath);
    } catch (error) {
      await fs.unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
    changedFiles += 1;
  }
  return changedFiles;
}

async function migrateDatabase(): Promise<void> {
  if (!process.env.SUPABASE_DATABASE_URL) {
    throw new Error("SUPABASE_DATABASE_URL must be set; refusing to target a fallback database.");
  }
  const client = await migrationPool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = 0");
    if (!(await tableExists(client, "users"))) {
      throw new Error('Required table "users" is missing; no changes were made.');
    }

    const userRows = await migrateUsers(client);
    console.log(`users: encrypted ${userRows} row(s)`);

    for (const spec of TABLE_SPECS) {
      if (!(await tableExists(client, spec.table))) {
        if (spec.optional) {
          console.log(`${spec.table}: skipped because the table is absent`);
          continue;
        }
        throw new Error(`Required table "${spec.table}" is missing; no changes were committed.`);
      }
      console.log(`${spec.table}: encrypted ${await migrateTable(client, spec)} row(s)`);
    }
    const remainingUsers = await countPlaintextRows(client, "users", [
      { column: "full_name", context: "users.fullName" },
      { column: "email", context: "users.email" },
      { column: "phone", context: "users.phone" },
      { column: "telegram", context: "users.telegram" },
    ]);
    if (remainingUsers > 0) {
      throw new Error("Plaintext customer fields remain in users; migration was rolled back.");
    }
    for (const spec of TABLE_SPECS) {
      if (await tableExists(client, spec.table)) {
        const remaining = await countPlaintextRows(client, spec.table, spec.fields);
        if (remaining > 0) {
          throw new Error(`Plaintext customer fields remain in ${spec.table}; migration was rolled back.`);
        }
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const apply = args.has("--apply");
  const filesOnly = args.has("--files-only");
  const databaseOnly = args.has("--database-only");
  if (filesOnly && databaseOnly) {
    throw new Error("Choose either --files-only or --database-only, not both.");
  }

  const filesDirectory = path.join(process.cwd(), "uploads", "support-chat");
  if (!apply) {
    if (filesOnly) {
      console.log(`support-chat files: ${await countPlaintextFiles(filesDirectory)} files need encryption`);
      console.log("Dry run only. No file changes were made.");
      return;
    }
    if (!process.env.SUPABASE_DATABASE_URL) {
      throw new Error("SUPABASE_DATABASE_URL must be set; refusing to target a fallback database.");
    }
    const client = await migrationPool.connect();
    try {
      await dryRun(client, filesDirectory);
      console.log("Dry run only. No database or file changes were made.");
    } finally {
      client.release();
    }
    return;
  }

  parseCustomerDataKey(process.env.CUSTOMER_DATA_ENCRYPTION_KEY);
  if (!filesOnly) await migrateDatabase();
  if (!databaseOnly) {
    const changedFiles = await migrateSupportFiles(filesDirectory);
    console.log(`support-chat files: encrypted ${changedFiles} file(s) on this host`);
  }
  console.log("Encryption backfill finished. Keep CUSTOMER_DATA_ENCRYPTION_ENABLED=false until the new code is ready to serve encrypted records.");
}

main()
  .catch((error) => {
    console.error(
      "Customer data encryption migration failed. No personal data was printed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await migrationPool.end();
  });
