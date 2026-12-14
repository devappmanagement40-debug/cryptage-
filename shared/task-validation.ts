import { z } from "zod";

export const MAX_TASK_INVITES = 2_147_483_647;
export const MAX_TASK_REWARD = 9_999_999.99999999;
export const MAX_TASK_PHYSICAL_REWARD_STOCK = 1_000_000;

const numericInput = z.preprocess(
  (value) => typeof value === "string" && value.trim() !== "" ? Number(value) : value,
  z.number().finite(),
);

const taskNameSchema = z.string().trim().min(1).max(200);
const taskDescriptionSchema = z.string().trim().min(1).max(2_000);
const requiredInvitesSchema = numericInput.pipe(
  z.number().int().min(1).max(MAX_TASK_INVITES),
);
const rewardUsdtSchema = numericInput.pipe(
  z.number()
    .positive()
    .max(MAX_TASK_REWARD)
    .refine((value) => Math.abs(value * 100_000_000 - Math.round(value * 100_000_000)) < 1e-5, {
      message: "La récompense doit avoir au plus huit décimales",
    }),
);
const sortOrderSchema = numericInput.pipe(
  z.number().int().min(0).max(MAX_TASK_INVITES),
);
const physicalRewardStockSchema = z.preprocess(
  (value) => typeof value === "string" && value.trim() !== "" ? Number(value) : value,
  z.number().int().min(0).max(MAX_TASK_PHYSICAL_REWARD_STOCK),
);

function validatePhysicalReward(
  value: {
    physicalRewardName?: string | null;
    physicalRewardImageUrl?: string | null;
    physicalRewardStock?: number;
  },
  ctx: z.RefinementCtx,
) {
  const name = value.physicalRewardName?.trim() || "";
  const imageUrl = value.physicalRewardImageUrl?.trim() || "";
  const stock = value.physicalRewardStock ?? 0;
  if (name && stock < 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["physicalRewardStock"],
      message: "Un prix physique doit avoir au moins une unité en stock.",
    });
  }
  if (!name && (imageUrl || stock > 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["physicalRewardName"],
      message: "Ajoutez le nom du prix physique avant son image ou son stock.",
    });
  }
}

export const adminTaskCreateSchema = z.object({
  name: taskNameSchema,
  description: taskDescriptionSchema,
  requiredInvites: requiredInvitesSchema,
  rewardUsdt: rewardUsdtSchema,
  physicalRewardName: z.string().trim().max(200).nullable().optional(),
  physicalRewardImageUrl: z.string().trim().max(2_048).nullable().optional(),
  physicalRewardStock: physicalRewardStockSchema.default(0),
  sortOrder: sortOrderSchema,
}).strict().superRefine(validatePhysicalReward);

export const adminTaskUpdateSchema = z.object({
  name: taskNameSchema.optional(),
  description: taskDescriptionSchema.optional(),
  requiredInvites: requiredInvitesSchema.optional(),
  rewardUsdt: rewardUsdtSchema.optional(),
  physicalRewardName: z.string().trim().max(200).nullable().optional(),
  physicalRewardImageUrl: z.string().trim().max(2_048).nullable().optional(),
  physicalRewardStock: physicalRewardStockSchema.optional(),
  sortOrder: sortOrderSchema.optional(),
  isActive: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Au moins un champ doit être modifié",
}).superRefine((value, ctx) => {
  if (
    value.physicalRewardName !== undefined ||
    value.physicalRewardImageUrl !== undefined ||
    value.physicalRewardStock !== undefined
  ) {
    validatePhysicalReward(value, ctx);
  }
});

export const taskIdSchema = z.string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(MAX_TASK_INVITES));

export const taskPhysicalRewardClaimIdSchema = z.string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(Number.MAX_SAFE_INTEGER));

export const taskPhysicalRewardReviewSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  note: z.string().trim().max(500).optional(),
}).strict();

export type AdminTaskCreateInput = z.infer<typeof adminTaskCreateSchema>;
export type AdminTaskUpdateInput = z.infer<typeof adminTaskUpdateSchema>;
export type TaskPhysicalRewardReviewInput = z.infer<typeof taskPhysicalRewardReviewSchema>;
