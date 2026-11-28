import {
  createCustomerDataBlindIndex,
  decryptCustomerValue,
  encryptCustomerValue,
  isCustomerDataEncryptionEnabled,
} from "./customer-data-crypto";
import type {
  AdminAuditLog,
  CustomerDataLookup,
  Deposit,
  ShareReport,
  SupportChatMessage,
  Transaction,
  User,
  Withdrawal,
  WithdrawalProof,
  WithdrawalWallet,
} from "@shared/schema";

type StringField = string | null | undefined;

function encryptField(value: StringField, context: string): StringField {
  return encryptCustomerValue(value, context);
}

function decryptField(value: StringField, context: string): StringField {
  return decryptCustomerValue(value, context);
}

function encryptFields<T extends object>(record: T, fields: Record<string, string>): T {
  const result = { ...record } as Record<string, unknown>;
  if (!isCustomerDataEncryptionEnabled()) return result as T;
  for (const [field, context] of Object.entries(fields)) {
    if (Object.prototype.hasOwnProperty.call(result, field)) {
      result[field] = encryptField(result[field] as StringField, context);
    }
  }
  return result as T;
}

function decryptFields<T extends object>(record: T, fields: Record<string, string>): T {
  const result = { ...record } as Record<string, unknown>;
  for (const [field, context] of Object.entries(fields)) {
    if (Object.prototype.hasOwnProperty.call(result, field)) {
      result[field] = decryptField(result[field] as StringField, context);
    }
  }
  return result as T;
}

const USER_FIELDS = {
  fullName: "users.fullName",
  email: "users.email",
  phone: "users.phone",
  telegram: "users.telegram",
} as const;

export function prepareUserForStorage<T extends Partial<User>>(record: T): T {
  return encryptFields(record, USER_FIELDS);
}

export function prepareUserLookupForStorage(
  userId: number,
  email: string | null | undefined,
  phone: string | null | undefined,
  country: string,
): CustomerDataLookup {
  if (!isCustomerDataEncryptionEnabled()) {
    throw new Error("Customer data lookup indexes require encryption to be enabled");
  }
  return {
    userId,
    emailHash: createCustomerDataBlindIndex(email?.trim().toLowerCase(), "users.email"),
    phoneHash: createCustomerDataBlindIndex(phone, "users.phone"),
    country,
  };
}

export function revealUser<T extends Partial<User>>(record: T): T {
  return decryptFields(record, USER_FIELDS);
}

const DEPOSIT_FIELDS = {
  accountName: "deposits.accountName",
  accountNumber: "deposits.accountNumber",
  screenshot: "deposits.screenshot",
  paymentMessage: "deposits.paymentMessage",
} as const;

export const prepareDepositForStorage = <T extends Partial<Deposit>>(record: T): T =>
  encryptFields(record, DEPOSIT_FIELDS);
export const revealDeposit = <T extends Partial<Deposit>>(record: T): T =>
  decryptFields(record, DEPOSIT_FIELDS);

const WITHDRAWAL_FIELDS = {
  accountName: "withdrawals.accountName",
  accountNumber: "withdrawals.accountNumber",
} as const;

export const prepareWithdrawalForStorage = <T extends Partial<Withdrawal>>(record: T): T =>
  encryptFields(record, WITHDRAWAL_FIELDS);
export const revealWithdrawal = <T extends Partial<Withdrawal>>(record: T): T =>
  decryptFields(record, WITHDRAWAL_FIELDS);

const WALLET_FIELDS = {
  accountName: "withdrawalWallets.accountName",
  accountNumber: "withdrawalWallets.accountNumber",
} as const;

export const prepareWithdrawalWalletForStorage = <T extends Partial<WithdrawalWallet>>(record: T): T =>
  encryptFields(record, WALLET_FIELDS);
export const revealWithdrawalWallet = <T extends Partial<WithdrawalWallet>>(record: T): T =>
  decryptFields(record, WALLET_FIELDS);

const SHARE_REPORT_FIELDS = {
  shareLink: "shareReports.shareLink",
  proofImage: "shareReports.proofImage",
} as const;

export const prepareShareReportForStorage = <T extends Partial<ShareReport>>(record: T): T =>
  encryptFields(record, SHARE_REPORT_FIELDS);
export const revealShareReport = <T extends Partial<ShareReport>>(record: T): T =>
  decryptFields(record, SHARE_REPORT_FIELDS);

const WITHDRAWAL_PROOF_FIELDS = {
  proofImage: "withdrawalProofs.proofImage",
  proofImage2: "withdrawalProofs.proofImage2",
  message: "withdrawalProofs.message",
} as const;

export const prepareWithdrawalProofForStorage = <T extends Partial<WithdrawalProof>>(record: T): T =>
  encryptFields(record, WITHDRAWAL_PROOF_FIELDS);
export const revealWithdrawalProof = <T extends Partial<WithdrawalProof>>(record: T): T =>
  decryptFields(record, WITHDRAWAL_PROOF_FIELDS);

const SUPPORT_MESSAGE_FIELDS = {
  message: "supportChatMessages.message",
  attachmentName: "supportChatMessages.attachmentName",
} as const;

export const prepareSupportMessageForStorage = <T extends Partial<SupportChatMessage>>(record: T): T =>
  encryptFields(record, SUPPORT_MESSAGE_FIELDS);
export const revealSupportMessage = <T extends Partial<SupportChatMessage>>(record: T): T =>
  decryptFields(record, SUPPORT_MESSAGE_FIELDS);

const TRANSACTION_FIELDS = { description: "transactions.description" } as const;
export const prepareTransactionForStorage = <T extends Partial<Transaction>>(record: T): T =>
  encryptFields(record, TRANSACTION_FIELDS);
export const revealTransaction = <T extends Partial<Transaction>>(record: T): T =>
  decryptFields(record, TRANSACTION_FIELDS);

const ADMIN_AUDIT_FIELDS = { details: "adminAuditLog.details" } as const;
export const prepareAdminAuditForStorage = <T extends Partial<AdminAuditLog>>(record: T): T =>
  encryptFields(record, ADMIN_AUDIT_FIELDS);
export const revealAdminAudit = <T extends Partial<AdminAuditLog>>(record: T): T =>
  decryptFields(record, ADMIN_AUDIT_FIELDS);
