import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import {
  prepareDepositForStorage,
  prepareShareReportForStorage,
  prepareSupportMessageForStorage,
  prepareTransactionForStorage,
  prepareUserForStorage,
  prepareUserLookupForStorage,
  prepareWithdrawalForStorage,
  prepareWithdrawalProofForStorage,
  revealDeposit,
  revealShareReport,
  revealSupportMessage,
  revealTransaction,
  revealUser,
  revealWithdrawal,
  revealWithdrawalProof,
} from "./customer-data-fields";
import {
  isCustomerDataEncryptionEnabled,
  isEncryptedCustomerValue,
} from "./customer-data-crypto";

const originalKey = process.env.CUSTOMER_DATA_ENCRYPTION_KEY;
const originalEnabled = process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED;
const originalSupabaseUrl = process.env.SUPABASE_DATABASE_URL;
const testKey = "07".repeat(32);

before(() => {
  process.env.CUSTOMER_DATA_ENCRYPTION_KEY = testKey;
  process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED = "true";
  process.env.SUPABASE_DATABASE_URL = "postgres://test.invalid/database";
});

after(() => {
  if (originalKey === undefined) delete process.env.CUSTOMER_DATA_ENCRYPTION_KEY;
  else process.env.CUSTOMER_DATA_ENCRYPTION_KEY = originalKey;
  if (originalEnabled === undefined) delete process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED;
  else process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED = originalEnabled;
  if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_DATABASE_URL;
  else process.env.SUPABASE_DATABASE_URL = originalSupabaseUrl;
});

test("user identifiers are encrypted and lookup hashes are stable", () => {
  const stored = prepareUserForStorage({
    fullName: "Ada Example",
    email: " Ada@Example.test ",
    phone: "+22501020304",
    telegram: "@ada",
  });

  assert.ok(isEncryptedCustomerValue(stored.fullName));
  assert.ok(isEncryptedCustomerValue(stored.email));
  assert.ok(isEncryptedCustomerValue(stored.phone));
  assert.ok(isEncryptedCustomerValue(stored.telegram));
  const lookup = prepareUserLookupForStorage(3, " Ada@Example.test ", "+22501020304", "CI");
  assert.ok(lookup.emailHash);
  assert.ok(lookup.phoneHash);
  assert.equal(
    lookup.emailHash,
    prepareUserLookupForStorage(4, "ada@example.test", "+22501020304", "CI").emailHash,
  );
  assert.deepEqual(revealUser(stored), {
    fullName: "Ada Example",
    email: " Ada@Example.test ",
    phone: "+22501020304",
    telegram: "@ada",
  });
});

test("payment and proof content is encrypted without changing ledger amounts", () => {
  const deposit = prepareDepositForStorage({
    accountName: "Ada Example",
    accountNumber: "01234567",
    screenshot: "data:image/png;base64,private",
    paymentMessage: "Payment made by Ada",
    amountUsdt: "10.00000000",
  });
  assert.ok(isEncryptedCustomerValue(deposit.accountName));
  assert.ok(isEncryptedCustomerValue(deposit.accountNumber));
  assert.ok(isEncryptedCustomerValue(deposit.screenshot));
  assert.ok(isEncryptedCustomerValue(deposit.paymentMessage));
  assert.equal(deposit.amountUsdt, "10.00000000");
  assert.deepEqual(revealDeposit(deposit), {
    accountName: "Ada Example",
    accountNumber: "01234567",
    screenshot: "data:image/png;base64,private",
    paymentMessage: "Payment made by Ada",
    amountUsdt: "10.00000000",
  });

  const withdrawal = prepareWithdrawalForStorage({
    accountName: "Ada Example",
    accountNumber: "wallet-address",
    amountUsdt: "3.00000000",
  });
  assert.ok(isEncryptedCustomerValue(withdrawal.accountNumber));
  assert.equal(revealWithdrawal(withdrawal).amountUsdt, "3.00000000");

  const shareReport = prepareShareReportForStorage({
    shareLink: "https://example.test/profile/ada",
    proofImage: "data:image/png;base64,proof",
  });
  assert.ok(isEncryptedCustomerValue(shareReport.shareLink));
  assert.ok(isEncryptedCustomerValue(shareReport.proofImage));
  assert.equal(revealShareReport(shareReport).shareLink, "https://example.test/profile/ada");

  const proof = prepareWithdrawalProofForStorage({
    proofImage: "data:image/png;base64,one",
    proofImage2: "data:image/png;base64,two",
    message: "My payment proof",
    displayAmountUsdt: "5.00000000",
  });
  assert.ok(isEncryptedCustomerValue(proof.proofImage));
  assert.ok(isEncryptedCustomerValue(proof.proofImage2));
  assert.ok(isEncryptedCustomerValue(proof.message));
  assert.equal(proof.displayAmountUsdt, "5.00000000");
  assert.equal(revealWithdrawalProof(proof).message, "My payment proof");
});

test("messages and customer-facing transaction descriptions are encrypted", () => {
  const support = prepareSupportMessageForStorage({
    message: "My personal details",
    attachmentName: "proof-for-ada.pdf",
    attachmentUrl: "/api/support-chat/files/support-aabbccddeeff00112233445566778899.pdf",
  });
  assert.ok(isEncryptedCustomerValue(support.message));
  assert.ok(isEncryptedCustomerValue(support.attachmentName));
  assert.equal(support.attachmentUrl, "/api/support-chat/files/support-aabbccddeeff00112233445566778899.pdf");
  assert.equal(revealSupportMessage(support).message, "My personal details");

  const transaction = prepareTransactionForStorage({
    description: "Commission niveau 1 de Ada Example",
    amountUsdt: "2.00000000",
  });
  assert.ok(isEncryptedCustomerValue(transaction.description));
  assert.equal(transaction.amountUsdt, "2.00000000");
  assert.equal(revealTransaction(transaction).description, "Commission niveau 1 de Ada Example");
});

test("stored fields stay compatible until an explicit rollout switch is enabled", () => {
  process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED = "false";
  const stored = prepareUserForStorage({
    fullName: "Ada Example",
    phone: "+22501020304",
  });
  assert.equal(stored.fullName, "Ada Example");
  assert.equal(stored.phone, "+22501020304");
  assert.throws(() => prepareUserLookupForStorage(3, undefined, "+22501020304", "CI"));
  process.env.CUSTOMER_DATA_ENCRYPTION_ENABLED = "true";
});

test("Replit development data stays in test mode without a Supabase target", () => {
  delete process.env.SUPABASE_DATABASE_URL;

  assert.equal(isCustomerDataEncryptionEnabled(), false);
  const stored = prepareUserForStorage({
    fullName: "Compte de test",
    email: "bitcapital.test@example.com",
  });
  assert.equal(stored.fullName, "Compte de test");
  assert.equal(stored.email, "bitcapital.test@example.com");
  assert.throws(() => prepareUserLookupForStorage(1, stored.email, undefined, "CI"));

  process.env.SUPABASE_DATABASE_URL = "postgres://test.invalid/database";
  assert.equal(isCustomerDataEncryptionEnabled(), true);
});
