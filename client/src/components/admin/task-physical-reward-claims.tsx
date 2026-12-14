import { useMutation, useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { getTaskPhysicalRewardCopy } from "@/lib/task-physical-reward-copy";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { currentLocale } from "@/lib/locale-types";
import type { TaskPhysicalRewardClaim } from "@shared/schema";
import { Check, Loader2, X } from "lucide-react";

export default function TaskPhysicalRewardClaims() {
  const { toast } = useToast();
  const { lang } = useI18n();
  const copy = getTaskPhysicalRewardCopy(lang);

  const { data: claims, isLoading, isError } = useQuery<TaskPhysicalRewardClaim[]>({
    queryKey: ["/api/admin/task-physical-reward-claims"],
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "approved" | "rejected" }) => {
      const response = await apiRequest("POST", `/api/admin/task-physical-reward-claims/${id}/review`, { status });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || copy.claimsLoadError);
      }
      return response.json();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["/api/admin/task-physical-reward-claims"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/admin/tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: copy.reviewSaved });
    },
    onError: (error: Error) => toast({ title: error.message, variant: "destructive" }),
  });

  const statusLabel = (status: TaskPhysicalRewardClaim["status"]) =>
    status === "approved" ? copy.approved : status === "rejected" ? copy.rejected : copy.pending;

  return (
    <section className="space-y-3 border-t pt-5">
      <h3 className="text-base font-bold">{copy.claimsTitle}</h3>
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : isError ? (
        <Card><CardContent className="py-6 text-center text-sm text-destructive">{copy.claimsLoadError}</CardContent></Card>
      ) : !claims?.length ? (
        <Card><CardContent className="py-6 text-center text-sm text-muted-foreground">{copy.claimsEmpty}</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {claims.map((claim) => (
            <Card key={claim.id} data-testid={`physical-prize-claim-${claim.id}`}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-start gap-3">
                  {claim.prizeImageUrlSnapshot ? (
                    <img
                      src={claim.prizeImageUrlSnapshot}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-lg border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-secondary text-xl">🏆</div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{claim.prizeNameSnapshot}</span>
                      <Badge variant={claim.status === "pending" ? "secondary" : "outline"}>
                        {statusLabel(claim.status)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {copy.task}: {claim.taskNameSnapshot} · {copy.member} #{claim.userId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {copy.requestedAt}: {new Date(claim.requestedAt).toLocaleString(currentLocale())}
                    </p>
                    {claim.reviewNote && <p className="text-xs text-muted-foreground">{claim.reviewNote}</p>}
                  </div>
                </div>
                {claim.status === "pending" && (
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={reviewMutation.isPending}
                      onClick={() => reviewMutation.mutate({ id: claim.id, status: "rejected" })}
                      data-testid={`button-reject-physical-prize-${claim.id}`}
                    >
                      <X className="mr-1 h-4 w-4" />
                      {copy.reject}
                    </Button>
                    <Button
                      size="sm"
                      disabled={reviewMutation.isPending}
                      onClick={() => reviewMutation.mutate({ id: claim.id, status: "approved" })}
                      data-testid={`button-approve-physical-prize-${claim.id}`}
                    >
                      {reviewMutation.isPending
                        ? <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                        : <Check className="mr-1 h-4 w-4" />}
                      {copy.approve}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
