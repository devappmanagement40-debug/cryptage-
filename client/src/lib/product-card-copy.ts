import type { Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "./additional-locales";

export type ProductCardCopy = {
  daily: string;
  term: string;
  days: string;
  total: string;
  priceLabel: string;
};

export const PRODUCT_CARD_COPY: Record<Lang, ProductCardCopy> = withAdditionalLocales({
  fr: {
    daily: "Bénéfice quotidien",
    term: "Durée",
    days: "jours",
    total: "Revenu total",
    priceLabel: "Prix",
  },
  en: {
    daily: "Daily benefit",
    term: "Duration",
    days: "days",
    total: "Total revenue",
    priceLabel: "Price",
  },
  ar: {
    daily: "العائد اليومي",
    term: "المدة",
    days: "أيام",
    total: "إجمالي العائد",
    priceLabel: "السعر",
  },
  zh: {
    daily: "每日收益",
    term: "周期",
    days: "天",
    total: "总收益",
    priceLabel: "价格",
  },
});
