import assert from "node:assert/strict";
import test from "node:test";
import {
  createCustomerDataBlindIndex,
  decryptCustomerBuffer,
  decryptCustomerValue,
  encryptCustomerBuffer,
  encryptCustomerValue,
  isEncryptedCustomerValue,
  parseCustomerDataKey,
} from "./customer-data-crypto";

const TEST_KEY = Buffer.alloc(32, 7);

test("customer values round-trip with authenticated encryption", () => {
  const encrypted = encryptCustomerValue("Client name", "users.fullName", TEST_KEY);
  assert.ok(encrypted);
  assert.notEqual(encrypted, "Client name");
  assert.ok(isEncryptedCustomerValue(encrypted));
  assert.equal(decryptCustomerValue(encrypted, "users.fullName", TEST_KEY), "Client name");
});

test("encrypted values use a fresh nonce for each write", () => {
  const first = encryptCustomerValue("same value", "users.fullName", TEST_KEY);
  const second = encryptCustomerValue("same value", "users.fullName", TEST_KEY);
  assert.notEqual(first, second);
  assert.equal(decryptCustomerValue(first, "users.fullName", TEST_KEY), "same value");
  assert.equal(decryptCustomerValue(second, "users.fullName", TEST_KEY), "same value");
});

test("ciphertext cannot be moved to another field context", () => {
  const encrypted = encryptCustomerValue("person@example.test", "users.email", TEST_KEY);
  assert.throws(
    () => decryptCustomerValue(encrypted, "users.phone", TEST_KEY),
  );
});

test("ciphertext tampering is rejected", () => {
  const encrypted = encryptCustomerValue("private text", "support.message", TEST_KEY)!;
  const replacement = encrypted.slice(-1) === "A" ? "B" : "A";
  assert.throws(() =>
    decryptCustomerValue(`${encrypted.slice(0, -1)}${replacement}`, "support.message", TEST_KEY),
  );
});

test("legacy plaintext remains readable for an explicit backfill", () => {
  assert.equal(decryptCustomerValue("legacy plain value", "users.fullName", TEST_KEY), "legacy plain value");
});

test("customer file buffers round-trip and preserve legacy files", () => {
  const original = Buffer.from([0, 1, 2, 3, 255]);
  const encrypted = encryptCustomerBuffer(original, "supportChatAttachments/example.pdf", TEST_KEY);
  assert.notDeepEqual(encrypted, original);
  assert.deepEqual(
    decryptCustomerBuffer(encrypted, "supportChatAttachments/example.pdf", TEST_KEY),
    original,
  );
  assert.deepEqual(
    decryptCustomerBuffer(original, "supportChatAttachments/example.pdf", TEST_KEY),
    original,
  );
});

test("empty values remain empty and do not require encryption", () => {
  assert.equal(encryptCustomerValue("", "users.email", TEST_KEY), "");
  assert.equal(decryptCustomerValue(null, "users.email", TEST_KEY), null);
});

test("blind indexes are stable but scoped by field", () => {
  const emailA = createCustomerDataBlindIndex(" Person@Example.test ", "users.email", TEST_KEY);
  const emailB = createCustomerDataBlindIndex("Person@Example.test", "users.email", TEST_KEY);
  const phone = createCustomerDataBlindIndex("Person@Example.test", "users.phone", TEST_KEY);
  assert.equal(emailA, emailB);
  assert.notEqual(emailA, phone);
});

test("encryption key configuration rejects invalid values", () => {
  assert.equal(parseCustomerDataKey("a".repeat(64)).length, 32);
  assert.throws(() => parseCustomerDataKey(undefined));
  assert.throws(() => parseCustomerDataKey("too short"));
});
