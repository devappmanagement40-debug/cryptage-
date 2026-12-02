import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
} from "node:crypto";

const ENCRYPTED_VALUE_PREFIX = "customer-data:v1:";
const ENCRYPTION_KEY_ENV = "CUSTOMER_DATA_ENCRYPTION_KEY";
const AES_GCM_IV_BYTES = 12;
const AES_GCM_TAG_BYTES = 16;
const AES_KEY_BYTES = 32;

export function isCustomerDataEncryptionEnabled(): boolean {
  // The customer-data backfill is intentionally scoped to Supabase. Keep a
  // Replit development database in plaintext test mode until its own schema
  // migration is supported, even when the shared rollout flag is enabled.
  return process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED === "true"
    && Boolean(process.env.SUPABASE_DATABASE_URL?.trim());
}

export function parseCustomerDataKey(value: string | undefined): Buffer {
  if (!value || !/^[a-f0-9]{64}$/i.test(value)) {
    throw new Error(`${ENCRYPTION_KEY_ENV} must be set to 64 hexadecimal characters`);
  }
  return Buffer.from(value, "hex");
}

function getCustomerDataKey(): Buffer {
  return parseCustomerDataKey(process.env[ENCRYPTION_KEY_ENV]);
}

export function isEncryptedCustomerValue(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(ENCRYPTED_VALUE_PREFIX);
}

export function encryptCustomerValue(
  value: string | null | undefined,
  context: string,
  key = getCustomerDataKey(),
): string | null | undefined {
  if (value === null || value === undefined || value === "") return value;
  if (isEncryptedCustomerValue(value)) {
    throw new Error("Refusing to encrypt an already encrypted customer value");
  }
  if (key.byteLength !== AES_KEY_BYTES) {
    throw new Error("Customer data encryption key must be 32 bytes");
  }
  if (!context) throw new Error("Customer data encryption context is required");

  const iv = randomBytes(AES_GCM_IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(context, "utf8"));
  const ciphertext = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    ENCRYPTED_VALUE_PREFIX.slice(0, -1),
    iv.toString("base64url"),
    authTag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(":");
}

export function decryptCustomerValue(
  value: string | null | undefined,
  context: string,
  key = getCustomerDataKey(),
): string | null | undefined {
  if (value === null || value === undefined || value === "") return value;
  if (!isEncryptedCustomerValue(value)) return value;
  if (key.byteLength !== AES_KEY_BYTES) {
    throw new Error("Customer data encryption key must be 32 bytes");
  }
  if (!context) throw new Error("Customer data encryption context is required");

  const parts = value.slice(ENCRYPTED_VALUE_PREFIX.length).split(":");
  if (parts.length !== 3 || parts.some((part) => !part)) {
    throw new Error("Unsupported or malformed customer data ciphertext");
  }
  const [ivValue, authTagValue, encryptedValue] = parts;

  const iv = Buffer.from(ivValue, "base64url");
  const authTag = Buffer.from(authTagValue, "base64url");
  const ciphertext = Buffer.from(encryptedValue, "base64url");
  if (iv.length !== AES_GCM_IV_BYTES || authTag.length !== AES_GCM_TAG_BYTES) {
    throw new Error("Unsupported or malformed customer data ciphertext");
  }

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(Buffer.from(context, "utf8"));
  decipher.setAuthTag(authTag);
  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
}

export function encryptCustomerBuffer(
  value: Buffer,
  context: string,
  key = getCustomerDataKey(),
): Buffer {
  const encrypted = encryptCustomerValue(value.toString("base64"), context, key);
  if (typeof encrypted !== "string") {
    throw new Error("Could not encrypt customer file");
  }
  return Buffer.from(encrypted, "utf8");
}

export function decryptCustomerBuffer(
  value: Buffer,
  context: string,
  key = getCustomerDataKey(),
): Buffer {
  const envelope = value.toString("utf8");
  if (!isEncryptedCustomerValue(envelope)) return value;
  const decrypted = decryptCustomerValue(envelope, context, key);
  if (typeof decrypted !== "string") {
    throw new Error("Could not decrypt customer file");
  }
  return Buffer.from(decrypted, "base64");
}

export function createCustomerDataBlindIndex(
  value: string | null | undefined,
  namespace: string,
  key = getCustomerDataKey(),
): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (key.byteLength !== AES_KEY_BYTES) {
    throw new Error("Customer data encryption key must be 32 bytes");
  }
  if (!namespace) throw new Error("Customer data blind-index namespace is required");

  const indexKey = Buffer.from(hkdfSync(
    "sha256",
    key,
    Buffer.from("customer-data-blind-index-v1", "utf8"),
    Buffer.from(namespace, "utf8"),
    AES_KEY_BYTES,
  ));
  return createHmac("sha256", indexKey)
    .update(value.normalize("NFKC").trim(), "utf8")
    .digest("hex");
}
