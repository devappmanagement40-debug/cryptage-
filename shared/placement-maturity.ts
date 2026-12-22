export const PLACEMENT_RETURN_TRANSACTION_TYPE = "placement_return";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface PlacementMaturity {
  maturesAt: Date;
  daysRemaining: number;
  isMature: boolean;
}

export function getPlacementMaturity(input: {
  purchasedAt: Date | string;
  cycleDays: number;
  now?: Date;
}): PlacementMaturity | null {
  const purchasedAt = input.purchasedAt instanceof Date
    ? new Date(input.purchasedAt.getTime())
    : new Date(input.purchasedAt);
  const now = input.now ? new Date(input.now.getTime()) : new Date();

  if (
    !Number.isFinite(purchasedAt.getTime()) ||
    !Number.isFinite(now.getTime()) ||
    !Number.isSafeInteger(input.cycleDays) ||
    input.cycleDays <= 0
  ) {
    return null;
  }

  const maturesAt = new Date(purchasedAt.getTime() + input.cycleDays * DAY_MS);
  if (!Number.isFinite(maturesAt.getTime())) return null;
  const remainingMs = Math.max(0, maturesAt.getTime() - now.getTime());

  return {
    maturesAt,
    daysRemaining: Math.ceil(remainingMs / DAY_MS),
    isMature: remainingMs === 0,
  };
}

export function placementReturnDescription(userProductId: number): string {
  return `Capital récupéré — placement #${userProductId}`;
}

export function parsePlacementReturnProductId(description: string): number | null {
  const match = description.match(/^Capital récupéré — placement #(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
