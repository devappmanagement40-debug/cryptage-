import { randomInt as cryptoRandomInt } from "node:crypto";

export type GiftCodeClaimRecord = {
  id: number;
  amount: string;
  amountMin: string | null;
  amountMax: string | null;
  currency: string;
  currentUses: number;
  maxUses: number;
  expiresAt: Date | string;
  isActive: boolean;
};

export type GiftCodeClaimTransaction = {
  lockGiftCode(giftCodeId: number): Promise<GiftCodeClaimRecord | undefined>;
  lockUser(userId: number): Promise<boolean>;
  hasClaim(userId: number, giftCodeId: number): Promise<boolean>;
  insertClaim(userId: number, giftCodeId: number): Promise<boolean>;
  incrementUse(giftCode: GiftCodeClaimRecord, now: Date): Promise<boolean>;
  creditUser(userId: number, amount: number): Promise<boolean>;
  recordReward(userId: number, amount: number): Promise<void>;
};

type RandomInt = (min: number, max: number) => number;

function amountToCents(value: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) throw new Error("Montant du code cadeau invalide.");

  const wholeAmount = Number(match[1]);
  const fractionCents = Number((match[2] || "").padEnd(2, "0"));
  const cents = wholeAmount * 100 + fractionCents;
  if (!Number.isSafeInteger(wholeAmount) || !Number.isSafeInteger(cents)) {
    throw new Error("Montant du code cadeau invalide.");
  }
  return cents;
}

export function assertGiftCodeClaimable(giftCode: GiftCodeClaimRecord, now: Date): void {
  if (!giftCode.isActive) throw new Error("Ce code n'est plus actif");

  const expiresAt = new Date(giftCode.expiresAt).getTime();
  if (!Number.isFinite(expiresAt) || expiresAt <= now.getTime()) {
    throw new Error("Ce code a expiré");
  }

  if (
    !Number.isInteger(giftCode.maxUses) ||
    giftCode.maxUses <= 0 ||
    !Number.isInteger(giftCode.currentUses) ||
    giftCode.currentUses < 0
  ) {
    throw new Error("Les limites d'utilisation de ce code sont invalides");
  }
  if (giftCode.currentUses >= giftCode.maxUses) {
    throw new Error("Ce code a atteint sa limite d'utilisation");
  }
}

export function resolveGiftCodeRewardAmount(
  giftCode: GiftCodeClaimRecord,
  randomInt: RandomInt = cryptoRandomInt,
): number {
  if (giftCode.amountMin !== null && giftCode.amountMax !== null) {
    const minimumCents = amountToCents(giftCode.amountMin);
    const maximumCents = amountToCents(giftCode.amountMax);
    if (minimumCents <= 0 || maximumCents < minimumCents) {
      throw new Error("Les montants de récompense du code cadeau sont invalides.");
    }
    if (maximumCents >= 2 ** 48) {
      throw new Error("Les bornes de récompense du code cadeau sont trop élevées.");
    }

    const selectedCents = randomInt(minimumCents, maximumCents + 1);
    if (
      !Number.isSafeInteger(selectedCents) ||
      selectedCents < minimumCents ||
      selectedCents > maximumCents
    ) {
      throw new Error("Le montant aléatoire du code cadeau est invalide.");
    }
    return selectedCents / 100;
  }

  const fixedAmountCents = amountToCents(giftCode.amount);
  if (fixedAmountCents <= 0) throw new Error("Montant du code cadeau invalide.");
  return fixedAmountCents / 100;
}

export async function claimGiftCodeInTransaction(
  tx: GiftCodeClaimTransaction,
  userId: number,
  giftCodeId: number,
  now = new Date(),
  randomInt: RandomInt = cryptoRandomInt,
): Promise<{ amount: number; currency: "USDT" }> {
  const giftCode = await tx.lockGiftCode(giftCodeId);
  if (!giftCode) throw new Error("Code cadeau introuvable");

  assertGiftCodeClaimable(giftCode, now);
  if (giftCode.currency !== "USDT") {
    throw new Error("Ce code cadeau est dans l’ancienne devise et ne peut pas être converti automatiquement. Demandez à l’administration un code USDT.");
  }
  if (!(await tx.lockUser(userId))) throw new Error("Utilisateur non trouvé");
  if (await tx.hasClaim(userId, giftCodeId)) {
    throw new Error("Vous avez déjà utilisé ce code");
  }

  const amount = resolveGiftCodeRewardAmount(giftCode, randomInt);
  if (!(await tx.insertClaim(userId, giftCodeId))) {
    throw new Error("Vous avez déjà utilisé ce code");
  }
  if (!(await tx.incrementUse(giftCode, now))) {
    throw new Error("Ce code n'est plus disponible");
  }
  if (!(await tx.creditUser(userId, amount))) {
    throw new Error("Utilisateur non trouvé");
  }
  await tx.recordReward(userId, amount);

  return { amount, currency: "USDT" };
}
