import { getTaskPhysicalRewardCopy } from "@/lib/task-physical-reward-copy";
import type { Lang } from "@/lib/locale-types";
import type { TaskPhysicalRewardClaimStatus } from "@shared/schema";

type Props = {
  lang: Lang;
  name: string | null;
  imageUrl: string | null;
  stock: number;
  status: TaskPhysicalRewardClaimStatus | null;
  isCompleted: boolean;
};

export default function TaskPhysicalRewardInfo({
  lang,
  name,
  imageUrl,
  stock,
  status,
  isCompleted,
}: Props) {
  if (!name || (isCompleted && !status)) return null;

  const copy = getTaskPhysicalRewardCopy(lang);
  const statusMessage = status === "pending"
    ? copy.claimPending
    : status === "approved"
      ? copy.claimApproved
      : status === "rejected"
        ? copy.claimRejected
        : stock <= 0
          ? copy.outOfStock
          : null;

  return (
    <div className="mt-2 flex min-w-0 items-center gap-2 rounded-md border border-emerald-100 bg-emerald-50/70 p-2">
      {imageUrl ? (
        <img src={imageUrl} alt="" className="h-9 w-9 shrink-0 rounded object-cover" />
      ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-white text-base" aria-hidden="true">🏆</span>
      )}
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-emerald-900">{name}</p>
        {statusMessage && (
          <p className={`text-[11px] leading-tight ${status === "rejected" || (!status && stock <= 0) ? "text-red-700" : "text-emerald-800"}`}>
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  );
}
