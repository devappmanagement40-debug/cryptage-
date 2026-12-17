export type ReferralLevelMember = {
  id: number;
  referralCode: string;
};

export type ReferralAliasRecord = {
  userId: number;
  aliasCode: string;
};

export type ReferralLevelDataSource<TMember extends ReferralLevelMember> = {
  getAliases(userIds: number[]): Promise<ReferralAliasRecord[]>;
  getMembersReferredBy(normalizedCodes: string[]): Promise<TMember[]>;
};

export function normalizeReferralCode(code: string | null | undefined): string {
  return code?.trim().toUpperCase() || "";
}

export function findUsersWithUnknownReferralCodes<
  TMember extends { id: number; referredBy: string | null },
>(
  members: TMember[],
  knownReferralCodes: Array<string | null | undefined>,
): TMember[] {
  const knownCodes = new Set(
    knownReferralCodes
      .map(normalizeReferralCode)
      .filter(Boolean),
  );

  return members.filter((member) => {
    const referredBy = normalizeReferralCode(member.referredBy);
    return referredBy !== "" && !knownCodes.has(referredBy);
  });
}

export async function resolveReferralLevels<TMember extends ReferralLevelMember>(
  root: TMember | undefined,
  maxLevel: number,
  dataSource: ReferralLevelDataSource<TMember>,
): Promise<TMember[][]> {
  const levelCount = Number.isInteger(maxLevel) && maxLevel > 0 ? maxLevel : 0;
  const levels: TMember[][] = [];
  if (!root) return Array.from({ length: levelCount }, () => []);

  const seenMemberIds = new Set<number>([root.id]);
  let parents = [root];

  for (let level = 1; level <= levelCount; level += 1) {
    if (parents.length === 0) {
      levels.push([]);
      continue;
    }

    const parentIds = parents.map((member) => member.id);
    const parentIdSet = new Set(parentIds);
    const aliases = await dataSource.getAliases(parentIds);
    const parentCodes = new Set(
      [
        ...parents.map((member) => member.referralCode),
        ...aliases
          .filter((alias) => parentIdSet.has(alias.userId))
          .map((alias) => alias.aliasCode),
      ]
        .map(normalizeReferralCode)
        .filter(Boolean),
    );
    if (parentCodes.size === 0) {
      levels.push([]);
      parents = [];
      continue;
    }

    const candidates = await dataSource.getMembersReferredBy(Array.from(parentCodes));
    const nextLevel: TMember[] = [];
    for (const candidate of candidates) {
      if (seenMemberIds.has(candidate.id)) continue;
      seenMemberIds.add(candidate.id);
      nextLevel.push(candidate);
    }
    levels.push(nextLevel);
    parents = nextLevel;
  }

  return levels;
}
