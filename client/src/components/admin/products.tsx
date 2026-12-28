import { currentLocale } from "@/lib/locale-types";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useConfirmDialog, useTextPromptDialog } from "@/components/ui/confirm-dialog-provider";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { rebrandText } from "@/lib/content";
import { Edit, Image as ImageIcon, Loader2, Plus, Trash2, ShoppingBag } from "lucide-react";
import type { Product } from "@shared/schema";
import { DEFAULT_EXPLORE_CYCLE_DAYS } from "@shared/product-settings";
import {
  getGeneratedProductCardColor,
  getProductCardColor,
} from "@shared/product-card-color";
import { isDefaultProductImageUrl } from "@shared/product-image-defaults";
import {
  amountToXofCents,
  calculateDailyEarningsCents,
  parseProductPurchaseLimit,
} from "@shared/product-purchase-policy";
import ImageUploader from "@/components/admin/image-uploader";
import { ProductVisualImage } from "@/components/product-visual-image";

const productSchema = z.object({
  name: z.string().min(2, "Nom requis"),
  productType: z.enum(["stability", "placement"]),
  price: z.string().min(1, "Prix requis"),
  maxPrice: z.string().optional(),
  dailyEarnings: z.string().optional(),
  dailyEarningsPercent: z.string().optional(),
  cycleTotal: z.string().optional(),
  cycleDays: z.string().min(1, "Durée requise"),
  imageUrl: z.string().optional(),
  cardColor: z.string().regex(/^#[0-9a-f]{6}$/i, "Choisissez une couleur valide."),
  maxOwned: z.string().optional().refine((value) => {
    try {
      parseProductPurchaseLimit(value);
      return true;
    } catch {
      return false;
    }
  }, "Le maximum d’achats doit être un entier positif ou 0."),
  stockPercentage: z.number().min(0).max(100).optional(),
}).superRefine((data, context) => {
  const minimum = Number(data.price);
  const maximum = data.productType === "placement" || !data.maxPrice?.trim()
    ? null
    : Number(data.maxPrice);
  const rate = data.dailyEarningsPercent?.trim() ? Number(data.dailyEarningsPercent) : null;
  const dailyEarnings = data.dailyEarnings?.trim() ? Number(data.dailyEarnings) : null;
  const cycleTotal = data.cycleTotal?.trim() ? Number(data.cycleTotal) : null;
  const cycleDays = Number(data.cycleDays);

  if (!Number.isFinite(minimum) || minimum <= 0) {
    context.addIssue({ code: "custom", path: ["price"], message: "Le montant d'achat doit être positif." });
  }
  if (maximum !== null && (!Number.isFinite(maximum) || maximum <= minimum)) {
    context.addIssue({ code: "custom", path: ["maxPrice"], message: "Le maximum doit dépasser le minimum." });
  }
  if (!Number.isInteger(cycleDays) || cycleDays <= 0) {
    context.addIssue({ code: "custom", path: ["cycleDays"], message: "La durée doit être un nombre entier positif." });
  }
  if (data.productType === "placement") {
    if (dailyEarnings === null || !Number.isFinite(dailyEarnings) || dailyEarnings <= 0) {
      context.addIssue({ code: "custom", path: ["dailyEarnings"], message: "Saisissez un gain journalier positif en USDT." });
    }
    if (cycleTotal === null || !Number.isFinite(cycleTotal) || cycleTotal <= 0) {
      context.addIssue({ code: "custom", path: ["cycleTotal"], message: "Saisissez le total des gains en USDT." });
    }
  } else if (maximum !== null) {
    if (rate === null || !Number.isFinite(rate) || rate <= 0) {
      context.addIssue({ code: "custom", path: ["dailyEarningsPercent"], message: "Saisissez un taux journalier positif." });
    }
  } else if (rate !== null || dailyEarnings === null || !Number.isFinite(dailyEarnings) || dailyEarnings <= 0) {
    context.addIssue({ code: "custom", path: ["dailyEarnings"], message: "Saisissez un gain journalier positif en USDT." });
  }
});

type ProductForm = z.infer<typeof productSchema>;

// ─── ImageUploadField ────────────────────────────────────────────────────────
function ImageUploadField({
  form,
  onUploadingChange,
  name,
  cardColor,
}: {
  form: any;
  onUploadingChange: (uploading: boolean) => void;
  name: string;
  cardColor: string;
}) {
  const currentValue: string = form.watch("imageUrl") || "";
  const automaticImage = !currentValue || isDefaultProductImageUrl(currentValue);
  return (
    <div className="space-y-3">
      {automaticImage && (
        <div className="space-y-2">
          <FormLabel>Aperçu du sachet 3D automatique</FormLabel>
          <div className="h-36 overflow-hidden rounded-xl border border-border bg-[#151b2a] p-2">
            <ProductVisualImage
              src={currentValue}
              name={name || "Nouveau produit"}
              cardColor={cardColor}
              className="h-full w-full rounded-lg object-contain"
              loading="eager"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Sans image personnalisée, le produit reçoit ce sachet avec son nom et la couleur choisie ci-dessus.
          </p>
        </div>
      )}
      <FormField
        control={form.control}
        name="imageUrl"
        render={() => (
          <FormItem>
            <FormLabel>Image personnalisée <span className="text-muted-foreground font-normal">(facultative)</span></FormLabel>
          <ImageUploader
            value={automaticImage ? "" : currentValue}
            onChange={(url) => form.setValue("imageUrl", url, { shouldValidate: true, shouldDirty: true })}
            onUploadingChange={onUploadingChange}
            purpose="product"
            uploadDisabled={import.meta.env.DEV}
            uploadDisabledMessage={import.meta.env.DEV ? "Les images des produits doivent être gérées depuis le panneau publié sur Plesk." : undefined}
            label=""
            previewHeight={112}
          />
          <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

function ProductAdminImage({ src, name, cardColor }: { src: string | null; name: string; cardColor: string | null }) {
  return (
    <ProductVisualImage
      src={src}
      name={name}
      cardColor={cardColor}
      className="h-16 w-16 shrink-0 rounded-xl border border-border bg-muted/30 object-contain p-1.5"
    />
  );
}

// ─── ProductFormFields ───────────────────────────────────────────────────────
interface ProductFormFieldsProps {
  form: any;
  isPending: boolean;
  submitLabel: string;
  currency: "USDT";
  autoColorFromName?: boolean;
  onSubmit: (data: ProductForm) => void;
}

function ProductFormFields({ form, isPending, submitLabel, currency, autoColorFromName = false, onSubmit }: ProductFormFieldsProps) {
  const [isImageUploading, setIsImageUploading] = useState(false);
  const productName = form.watch("name") || "";
  const cardColor = form.watch("cardColor") || getGeneratedProductCardColor(productName);
  const isPlacement = form.watch("productType") === "placement";
  const hasVariableAmount = !isPlacement && Boolean(form.watch("maxPrice")?.trim());
  const minimum = Number(form.watch("price") || 0);
  const dailyRate = Number(form.watch("dailyEarningsPercent") || 0);
  const fixedDailyEarnings = Number(form.watch("dailyEarnings") || 0);
  const fixedCycleTotal = Number(form.watch("cycleTotal") || 0);
  const cycleDays = Number(form.watch("cycleDays") || 0);
  let dailyAtMinimumCents: number | null = null;
  let totalAtMinimumCents: number | null = null;
  try {
    if (isPlacement) {
      totalAtMinimumCents = amountToXofCents(fixedCycleTotal);
      dailyAtMinimumCents = amountToXofCents(fixedDailyEarnings);
    } else {
      dailyAtMinimumCents = hasVariableAmount
        ? calculateDailyEarningsCents({
          investedAmountCents: amountToXofCents(minimum),
          dailyRateHundredths: amountToXofCents(dailyRate),
        })
        : amountToXofCents(fixedDailyEarnings);
      totalAtMinimumCents = dailyAtMinimumCents * cycleDays;
    }
  } catch {
    dailyAtMinimumCents = null;
    totalAtMinimumCents = null;
  }
  return (
    <form
      onSubmit={(event) => {
        if (isImageUploading) {
          event.preventDefault();
          return;
        }
        void form.handleSubmit(onSubmit)(event);
      }}
      className="space-y-4"
    >
      {/* Name */}
      <FormField control={form.control} name="name" render={({ field }) => (
        <FormItem>
          <FormLabel>Nom du produit</FormLabel>
          <FormControl>
            <Input
              {...field}
              placeholder="Ex. Produit 1"
              onChange={(event) => {
                field.onChange(event);
                if (autoColorFromName && !form.getFieldState("cardColor").isDirty) {
                  form.setValue("cardColor", getGeneratedProductCardColor(event.target.value), {
                    shouldValidate: true,
                  });
                }
              }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={form.control} name="productType" render={({ field }) => (
        <FormItem>
          <FormLabel>Catégorie du catalogue</FormLabel>
          <FormControl>
            <select
              {...field}
              onChange={(event) => {
                const nextType = event.target.value as ProductForm["productType"];
                if (nextType === "placement" && field.value !== "placement") {
                  form.setValue("maxPrice", "", { shouldDirty: true });
                  form.setValue("dailyEarningsPercent", "", { shouldDirty: true });
                  form.setValue("cycleTotal", "", { shouldDirty: true });
                } else if (nextType === "stability" && field.value === "placement") {
                  form.setValue("maxPrice", "", { shouldDirty: true });
                  form.setValue("dailyEarningsPercent", "", { shouldDirty: true });
                }
                field.onChange(event);
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              data-testid="select-product-catalog"
            >
              <option value="stability">Investissement</option>
              <option value="placement">Placement</option>
            </select>
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />

      {/* Placement has one fixed purchase price. Other catalogs may still use a range. */}
      <div className={`grid gap-4 ${isPlacement ? "grid-cols-1" : "grid-cols-2"}`}>
        <FormField control={form.control} name="price" render={({ field }) => (
          <FormItem>
            <FormLabel>{isPlacement ? "Montant d’achat fixe" : "Montant minimum"} ({currency})</FormLabel>
            <FormControl><Input {...field} type="number" min="0.01" step="0.01" placeholder="Ex. 50" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        {!isPlacement && <FormField control={form.control} name="maxPrice" render={({ field }) => (
          <FormItem>
            <FormLabel>Montant maximum ({currency})</FormLabel>
            <FormControl>
              <Input
                {...field}
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Vide = prix fixe"
                onChange={(event) => {
                  field.onChange(event);
                  if (event.target.value.trim()) {
                    form.setValue("dailyEarnings", "", { shouldDirty: true });
                  } else {
                    form.setValue("dailyEarningsPercent", "", { shouldDirty: true });
                  }
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />}
      </div>

      {/* Payout terms */}
      <div className={`grid gap-4 ${isPlacement ? "grid-cols-2" : "grid-cols-1"}`}>
        {isPlacement ? (
          <>
          <FormField control={form.control} name="dailyEarnings" render={({ field }) => (
            <FormItem>
              <FormLabel>Gain journalier ({currency})</FormLabel>
              <FormControl><Input {...field} type="number" min="0.01" step="0.01" placeholder="Ex. 2" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="cycleTotal" render={({ field }) => (
            <FormItem>
              <FormLabel>Total des gains du cycle ({currency})</FormLabel>
              <FormControl><Input {...field} type="number" min="0.01" step="0.01" placeholder="Ex. 50" /></FormControl>
              <p className="text-[10px] text-muted-foreground">Ce montant est crédité avec le capital à l’échéance.</p>
              <FormMessage />
            </FormItem>
          )} />
          </>
        ) : hasVariableAmount ? (
          <FormField control={form.control} name="dailyEarningsPercent" render={({ field }) => (
            <FormItem>
              <FormLabel>Gain journalier (%)</FormLabel>
              <FormControl><Input {...field} type="number" min="0.01" step="0.01" placeholder="Ex. 2" /></FormControl>
              <p className="text-[10px] text-muted-foreground">Pourcentage du montant investi versé chaque jour.</p>
              <FormMessage />
            </FormItem>
          )} />
        ) : (
        <FormField control={form.control} name="dailyEarnings" render={({ field }) => (
          <FormItem>
            <FormLabel>Gains/jour ({currency})</FormLabel>
            <FormControl><Input {...field} type="number" min="0.01" step="0.01" placeholder="Ex: 300" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        )}
      </div>

      {/* Cycle */}
      <FormField control={form.control} name="cycleDays" render={({ field }) => (
        <FormItem>
          <FormLabel>Durée (jours)</FormLabel>
          <FormControl><Input {...field} type="number" /></FormControl>
          <FormMessage />
        </FormItem>
      )} />

      {/* Total return preview */}
      {minimum > 0 && dailyAtMinimumCents !== null && dailyAtMinimumCents > 0 && cycleDays > 0 && (
        <div className="bg-primary/10 rounded-lg p-3 text-sm">
          {isPlacement && (
            <p className="text-muted-foreground">
              Gain journalier : <strong>{(dailyAtMinimumCents / 100).toLocaleString(currentLocale())} {currency}</strong>
            </p>
          )}
          <p className="mt-1 text-muted-foreground">{isPlacement ? "Total des gains versé à l’échéance :" : "Retour total estimé au montant minimum :"}</p>
          <p className="font-bold text-primary text-lg">
             {((totalAtMinimumCents ?? dailyAtMinimumCents * cycleDays) / 100).toLocaleString(currentLocale())} {currency}
          </p>
          {isPlacement && (
            <p className="mt-1 text-xs text-muted-foreground">
              Crédit automatique à l’échéance : le capital et les gains sont versés ensemble au solde des gains.
            </p>
          )}
        </div>
      )}

      {/* Conditions */}
      <div className="border rounded-lg p-3 space-y-3 bg-muted/30">
        <p className="text-sm font-semibold text-foreground flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" /> Conditions d'achat
        </p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="maxOwned" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs">Max achats / utilisateur</FormLabel>
              <FormControl>
                <Input {...field} type="number" min="0" step="1" placeholder="0 = illimité" />
              </FormControl>
              <p className="text-[10px] text-muted-foreground">0 = illimité. Chaque achat compte, même après échéance.</p>
              <FormMessage />
            </FormItem>
          )} />
        </div>
      </div>

      {isPlacement ? (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <p className="text-sm font-semibold text-blue-900">Versement à la fin du cycle</p>
          <p className="mt-0.5 text-[11px] text-blue-800">
            À l’échéance, le capital et le total des gains sont crédités ensemble au solde des gains. Les achats antérieurs gardent leurs conditions.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm font-semibold text-emerald-800">Crédit automatique après 24 heures</p>
          <p className="mt-0.5 text-[11px] text-emerald-700">
            Pour chaque nouvel achat, les gains sont crédités après chaque période complète de 24 h à compter de l’achat. Les achats antérieurs gardent leurs conditions.
          </p>
        </div>
      )}

      {/* Stock percentage */}
      <div className="border rounded-lg p-3 space-y-2 bg-slate-50">
        <FormField control={form.control} name="stockPercentage" render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-between mb-1">
              <FormLabel className="text-sm font-semibold">
                 📊 Indicateur de stock manuel
              </FormLabel>
              <span
                className="text-sm font-extrabold px-2 py-0.5 rounded-full text-white"
                style={{
                  background: (field.value ?? 0) >= 100
                    ? "#ef4444"
                    : (field.value ?? 0) >= 75
                    ? "#8b5cf6"
                    : (field.value ?? 0) >= 50
                    ? "#f97316"
                    : (field.value ?? 0) >= 25
                    ? "#eab308"
                    : "#2271c5",
                }}
              >
                {field.value ?? 0}%
              </span>
            </div>
            <FormControl>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={field.value ?? 0}
                onChange={e => field.onChange(Number(e.target.value))}
                className="w-full accent-current h-2 rounded-full cursor-pointer"
              />
            </FormControl>
            <p className="text-[10px] text-muted-foreground">
              À 100 % → achat bloqué. Cette valeur ne baisse pas automatiquement après un achat.
            </p>
            <FormMessage />
          </FormItem>
        )} />
      </div>

      <FormField control={form.control} name="cardColor" render={({ field }) => (
        <FormItem>
          <FormLabel>Couleur du produit</FormLabel>
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <FormControl>
              <input
                type="color"
                value={field.value || getGeneratedProductCardColor(productName)}
                onChange={field.onChange}
                className="h-11 w-14 cursor-pointer rounded border-0 bg-transparent p-0"
                aria-label="Choisir la couleur du produit"
                data-testid="input-product-card-color"
              />
            </FormControl>
            <span className="font-mono text-sm uppercase">{cardColor}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="ms-auto"
              onClick={() => form.setValue("cardColor", getGeneratedProductCardColor(productName), {
                shouldDirty: true,
                shouldValidate: true,
              })}
              data-testid="button-product-auto-color"
            >
              Couleur automatique
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            La teinte est dérivée du nom du produit et peut être modifiée ici.
          </p>
          <FormMessage />
        </FormItem>
      )} />

      {/* Image */}
      <ImageUploadField
        form={form}
        onUploadingChange={setIsImageUploading}
        name={productName}
        cardColor={cardColor}
      />

      <Button type="submit" className="w-full" disabled={isPending || isImageUploading} data-testid="button-save-product">
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : submitLabel}
      </Button>
    </form>
  );
}

// ─── AdminProducts ────────────────────────────────────────────────────────────
export default function AdminProducts() {
  const { toast } = useToast();
  const confirm = useConfirmDialog();
  const promptText = useTextPromptDialog();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<"all" | "stability" | "placement">("all");

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/admin/products/all"],
  });
  const catalogProducts = (products || []).filter(
    (product) =>
      product.market === "international" &&
      product.currency?.toUpperCase() === "USDT",
  );
  const catalogCounts = {
    all: catalogProducts.length,
    stability: catalogProducts.filter((product) => product.productType !== "placement").length,
    placement: catalogProducts.filter((product) => product.productType === "placement").length,
  };
  const visibleProducts = catalogFilter === "all"
    ? catalogProducts
    : catalogProducts.filter((product) => product.productType === catalogFilter);
  const { data: legacyPositionSummary } = useQuery<{ activeCount: number }>({
    queryKey: ["/api/admin/currency-migration/summary"],
  });

  const defaultValues: ProductForm = {
    name: "", productType: "stability", price: "", maxPrice: "", dailyEarnings: "", dailyEarningsPercent: "", cycleTotal: "", cycleDays: String(DEFAULT_EXPLORE_CYCLE_DAYS),
    imageUrl: "", cardColor: getGeneratedProductCardColor(""), maxOwned: "0", stockPercentage: 0,
  };

  const editForm = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues });
  const createForm = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues });

  const createMutation = useMutation({
    mutationFn: async (data: ProductForm) => {
      const res = await apiRequest("POST", "/api/admin/products", {
        ...data,
        maxOwned: parseProductPurchaseLimit(data.maxOwned),
        maxPrice: data.productType === "placement" ? null : data.maxPrice?.trim() ? parseFloat(data.maxPrice) : null,
        dailyEarnings: parseFloat(data.dailyEarnings || ""),
        dailyEarningsPercent: data.productType === "placement" ? null : data.dailyEarningsPercent?.trim() ? parseFloat(data.dailyEarningsPercent) : null,
        cycleTotal: data.productType === "placement" ? parseFloat(data.cycleTotal || "") : undefined,
        totalReturn: data.productType === "placement" ? parseFloat(data.cycleTotal || "") : undefined,
        requiredVipLevel: 0,
        requiredInvestmentUsdt: "0.00",
        market: "international",
        currency: "USDT",
      });
      if (!res.ok) { const r = await res.json(); throw new Error(r.message || "Erreur"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products?catalog=placement"] });
      toast({ title: "✅ Produit créé!" });
      setShowCreateForm(false);
      createForm.reset(defaultValues);
    },
    onError: (e: any) => toast({ title: e.message || "Erreur", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ProductForm }) => {
      const payload = {
        name: data.name,
        productType: data.productType,
        market: "international",
        currency: "USDT",
        price: parseFloat(data.price),
        maxPrice: data.productType === "placement" ? null : data.maxPrice?.trim() ? parseFloat(data.maxPrice) : null,
        dailyEarnings: parseFloat(data.dailyEarnings || ""),
        dailyEarningsPercent: data.productType === "placement" ? null : data.dailyEarningsPercent?.trim() ? parseFloat(data.dailyEarningsPercent) : null,
        cycleTotal: data.productType === "placement" ? parseFloat(data.cycleTotal || "") : undefined,
        cycleDays: parseInt(data.cycleDays),
        totalReturn: data.productType === "placement"
          ? parseFloat(data.cycleTotal || "")
          : data.maxPrice?.trim()
          ? undefined
          : parseFloat((parseFloat(data.dailyEarnings || "0") * parseInt(data.cycleDays)).toFixed(2)),
        imageUrl: data.imageUrl || null,
        cardColor: data.cardColor,
        maxOwned: parseProductPurchaseLimit(data.maxOwned),
        stockPercentage: Math.min(100, Math.max(0, data.stockPercentage ?? 0)),
      };
      const res = await apiRequest("PATCH", `/api/admin/products/${id}`, payload);
      if (!res.ok) { const r = await res.json(); throw new Error(r.message || "Erreur"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products?catalog=placement"] });
      toast({ title: "✅ Produit mis à jour!" });
      setSelectedProduct(null);
    },
    onError: (e: any) => toast({ title: e.message || "Erreur", variant: "destructive" }),
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/products/${id}`, { isActive });
      if (!res.ok) { const r = await res.json(); throw new Error(r.message || "Erreur"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products?catalog=placement"] });
    },
    onError: (e: any) => toast({ title: e.message || "Erreur", variant: "destructive" }),
  });

  const toggleUnavailableMutation = useMutation({
    mutationFn: async ({ id, isUnavailable }: { id: number; isUnavailable: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/products/${id}`, { isUnavailable });
      if (!res.ok) { const r = await res.json(); throw new Error(r.message || "Erreur"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products?catalog=placement"] });
    },
    onError: (e: any) => toast({ title: e.message || "Erreur", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/products/${id}`, {});
      if (!res.ok) { const r = await res.json(); throw new Error(r.message || "Erreur"); }
      return res.json();
    },
      onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products?catalog=placement"] });
        toast({
          title: result.archived ? "Produit retiré du catalogue" : "Produit supprimé",
          description: result.archived ? "Les achats existants et leur historique sont conservés." : undefined,
        });
    },
    onError: (e: any) => toast({ title: e.message || "Erreur", variant: "destructive" }),
  });

  const closeLegacyPositionsMutation = useMutation({
    mutationFn: async (confirmation: string) => {
      const response = await apiRequest("POST", "/api/admin/currency-migration/close-purchased-products", { confirmation });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "La clôture des achats a échoué.");
      }
      return response.json() as Promise<{ closedCount: number }>;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/currency-migration/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Anciens achats clôturés",
        description: `${result.closedCount} achat(s) retiré(s) des portefeuilles actifs. L’historique reste conservé; les gains en attente ne sont pas crédités automatiquement.`,
      });
    },
    onError: (error: Error) => toast({ title: "Clôture impossible", description: error.message, variant: "destructive" }),
  });

  const openEdit = (product: Product) => {
    setSelectedProduct(product);
    editForm.reset({
      name: rebrandText(product.name),
      productType: product.productType === "placement" ? "placement" : "stability",
      price: product.currency === "USDT" ? product.price.toString() : "",
      maxPrice: product.productType === "placement" ? "" : product.maxPrice?.toString() || "",
      dailyEarnings: product.currency === "USDT" && product.dailyEarningsPercent == null ? product.dailyEarnings.toString() : "",
      dailyEarningsPercent: product.productType === "placement" ? "" : product.dailyEarningsPercent?.toString() || "",
      cycleTotal: product.productType === "placement" ? Number(product.totalReturn).toFixed(2) : "",
      cycleDays: product.cycleDays.toString(),
      imageUrl: product.imageUrl || "",
      cardColor: getProductCardColor(product.name, product.cardColor),
      maxOwned: String(product.maxOwned ?? 0),
      stockPercentage: product.stockPercentage ?? 0,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-foreground">Catalogue des produits USDT</h3>
          <p className="text-sm text-muted-foreground">Gère les produits, leurs images et leur catalogue d’affichage.</p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} {visibleProducts.length === 1 ? "produit" : "produits"}
          </p>
          <Button
            onClick={() => {
              setShowCreateForm(true);
              createForm.reset({
                ...defaultValues,
                productType: catalogFilter === "placement" ? "placement" : "stability",
              });
            }}
            data-testid="button-add-product"
          >
            <Plus className="w-4 h-4 mr-2" />Nouveau plan USDT
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-muted/20 p-2" role="group" aria-label="Filtrer les produits par catalogue">
        {([
          ["all", "Tous"],
          ["stability", "Investissement"],
          ["placement", "Placement"],
        ] as const).map(([value, label]) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={catalogFilter === value ? "default" : "outline"}
            aria-pressed={catalogFilter === value}
            onClick={() => setCatalogFilter(value)}
            data-testid={`filter-product-catalog-${value}`}
          >
            {label}
            <span className="ml-2 rounded-full bg-background/20 px-1.5 py-0.5 text-[11px]">
              {catalogCounts[value]}
            </span>
          </Button>
        ))}
      </div>

      {legacyPositionSummary && legacyPositionSummary.activeCount > 0 && (
        <Card className="border-amber-500/50">
          <CardContent className="space-y-2 p-4">
            <p className="font-semibold">Anciens achats à retirer des portefeuilles actifs</p>
            <p className="text-sm text-muted-foreground">
              {legacyPositionSummary.activeCount} achat(s) historique(s) à archiver.
              La clôture arrête les gains futurs et masque ces achats du portefeuille actif. L’historique reste conservé; les gains en attente ne sont pas crédités automatiquement.
            </p>
            <Button
              type="button"
              variant="destructive"
              disabled={closeLegacyPositionsMutation.isPending}
              onClick={async () => {
                const phrase = "CLOTURER LES ACHATS ACTIFS";
                const confirmation = await promptText({
                  message: "Cette action clôture tous les anciens achats actifs sans verser les gains en attente. L’historique sera conservé. Saisissez exactement CLOTURER LES ACHATS ACTIFS pour continuer.",
                  expectedText: phrase,
                  placeholder: phrase,
                });
                if (confirmation !== null) closeLegacyPositionsMutation.mutate(confirmation);
              }}
            >
              {closeLegacyPositionsMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Clôturer les anciens achats actifs
            </Button>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)
      ) : visibleProducts.length > 0 ? (
        visibleProducts.map((product) => (
          <Card key={product.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <ProductAdminImage src={product.imageUrl} name={product.name} cardColor={product.cardColor} />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground">{rebrandText(product.name)}</p>
                      <Badge variant="outline" className="text-xs">
                        {product.productType === "placement" ? "Placement" : "Investissement"}
                      </Badge>
                      {product.isFree && <Badge variant="secondary" className="text-xs">Gratuit</Badge>}
                      <Badge variant={product.isActive ? "default" : "outline"} className="text-xs">
                        {product.isActive ? "Actif" : "Inactif"}
                      </Badge>
                      {product.isUnavailable && (
                        <Badge className="text-xs bg-orange-500 text-white">Indisponible</Badge>
                      )}
                    </div>
                     {product.currency === "USDT" ? (
                       <p className="text-sm text-muted-foreground">
                           {Number(product.price).toLocaleString(currentLocale())}
                           {product.productType !== "placement" && product.maxPrice != null ? `–${Number(product.maxPrice).toLocaleString(currentLocale())}` : ""}
                            {" USDT — "}{product.productType === "placement"
                                ? `${Number(product.totalReturn).toLocaleString(currentLocale())} USDT au total; gain journalier ${Number(product.dailyEarnings).toLocaleString(currentLocale())} USDT`
                             : product.dailyEarningsPercent != null
                            ? `${Number(product.dailyEarningsPercent).toLocaleString(currentLocale())}%/jour`
                            : `${Number(product.dailyEarnings).toLocaleString(currentLocale())} USDT/jour`}
                       </p>
                     ) : (
                       <p className="text-sm font-medium text-amber-700">Anciennes valeurs non converties — reconfigurer en USDT</p>
                     )}
                    <div className="flex gap-2 mt-0.5 flex-wrap">
                      {Number(product.maxOwned) > 0 && (
                        <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                          🛒 Max {product.maxOwned}/utilisateur
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {/* Unavailable toggle */}
                  <div className="flex flex-col items-center gap-0.5 mr-1">
                    <span className="text-[9px] text-muted-foreground leading-none">Indispo</span>
                    <Switch
                      checked={!!product.isUnavailable}
                      onCheckedChange={(checked) => toggleUnavailableMutation.mutate({ id: product.id, isUnavailable: checked })}
                      className="data-[state=checked]:bg-orange-500 scale-75"
                      data-testid={`switch-unavailable-${product.id}`}
                    />
                  </div>
                  {/* Active toggle */}
                  <div className="flex flex-col items-center gap-0.5 mr-1">
                    <span className="text-[9px] text-muted-foreground leading-none">Actif</span>
                    <Switch
                      checked={product.isActive}
                      onCheckedChange={(checked) => toggleMutation.mutate({ id: product.id, isActive: checked })}
                      className="scale-75"
                      data-testid={`switch-product-${product.id}`}
                    />
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(product)} data-testid={`button-edit-product-${product.id}`}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  {!product.isFree && (
                    <Button
                      size="icon" variant="ghost" className="text-destructive"
                      onClick={async () => {
                        if (await confirm({ message: `Supprimer "${product.name}" ?` })) {
                          deleteMutation.mutate(product.id);
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-product-${product.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {product.currency === "USDT" && (
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-muted-foreground">{product.productType === "placement" ? "Montant d’achat fixe (USDT)" : product.maxPrice != null ? "Fourchette (USDT)" : "Prix (USDT)"}</p>
                    <p className="font-medium text-foreground">
                      {Number(product.price).toLocaleString(currentLocale())}
                      {product.productType !== "placement" && product.maxPrice != null ? `–${Number(product.maxPrice).toLocaleString(currentLocale())}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{product.productType === "placement" ? "Gain journalier (USDT)" : product.dailyEarningsPercent != null ? "Gain journalier" : "Gains/jour (USDT)"}</p>
                    <p className="font-medium text-foreground">
                      {product.productType === "placement"
                        ? Number(product.dailyEarnings).toLocaleString(currentLocale())
                        : product.dailyEarningsPercent != null
                        ? `${Number(product.dailyEarningsPercent).toLocaleString(currentLocale())}% / jour`
                        : Number(product.dailyEarnings).toLocaleString(currentLocale())}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{product.productType === "placement" ? `Total des gains (USDT, ${product.cycleDays}j)` : `Total (USDT, ${product.cycleDays}j)`}</p>
                    <p className="font-medium text-primary">{Number(product.totalReturn).toLocaleString(currentLocale())}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      ) : (
        <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-muted-foreground">
          <ImageIcon className="mx-auto mb-2 h-7 w-7 opacity-70" aria-hidden="true" />
          <p className="font-medium text-foreground">Aucun produit dans ce catalogue</p>
          <p className="mt-1 text-sm">Crée un produit ou change son catalogue pour le faire apparaître ici.</p>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreateForm} onOpenChange={(open) => { if (!open) { setShowCreateForm(false); createForm.reset(defaultValues); } }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nouveau plan USDT</DialogTitle></DialogHeader>
          {createForm.watch("productType") !== "placement" && <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Starter", range: "50–999 USDT", name: "BIT CAPITAL STARTER", minimum: "50", maximum: "999", dailyRate: "2.5", cycleDays: "200" },
              { label: "Advanced", range: "1 000–9 999 USDT", name: "BIT CAPITAL ADVANCED", minimum: "1000", maximum: "9999", dailyRate: "3", cycleDays: "50" },
              { label: "Elite", range: "10 000–50 000 USDT", name: "BIT CAPITAL ELITE", minimum: "10000", maximum: "50000", dailyRate: "5", cycleDays: "20" },
            ].map((tier) => (
              <Button
                key={tier.name}
                type="button"
                size="sm"
                variant="outline"
                className="h-auto min-h-12 px-1 text-[10px] leading-tight"
                onClick={() => {
                  createForm.setValue("name", tier.name, { shouldDirty: true });
                  if (!createForm.getFieldState("cardColor").isDirty) {
                    createForm.setValue("cardColor", getGeneratedProductCardColor(tier.name), { shouldValidate: true });
                  }
                  createForm.setValue("price", tier.minimum, { shouldDirty: true });
                  createForm.setValue("maxPrice", tier.maximum, { shouldDirty: true });
                  createForm.setValue("dailyEarnings", "", { shouldDirty: true });
                  createForm.setValue("dailyEarningsPercent", tier.dailyRate, { shouldDirty: true });
                  createForm.setValue("cycleDays", tier.cycleDays, { shouldDirty: true });
                }}
              >
                <span className="flex flex-col items-center gap-1">
                  <span className="font-semibold">{tier.label}</span>
                  <span className="text-[9px] text-muted-foreground">{tier.range}</span>
                </span>
              </Button>
            ))}
          </div>}
          <Form {...createForm}>
            <ProductFormFields
              form={createForm}
              isPending={createMutation.isPending}
              submitLabel="Créer"
              currency="USDT"
              autoColorFromName
              onSubmit={(d) => createMutation.mutate(d)}
            />
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => { if (!open) setSelectedProduct(null); }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Modifier — {selectedProduct?.name}</DialogTitle></DialogHeader>
          <Form {...editForm}>
            <ProductFormFields
              form={editForm}
              isPending={updateMutation.isPending}
              submitLabel="Enregistrer"
              currency="USDT"
              onSubmit={(d) => { if (selectedProduct) updateMutation.mutate({ id: selectedProduct.id, data: d }); }}
            />
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
