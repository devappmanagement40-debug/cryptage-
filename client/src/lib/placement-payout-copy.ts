import type { Lang } from "@/lib/locale-types";

export const PLACEMENT_PAYOUT_COPY: Record<Lang, {
  dailyLabel: string;
  timingLabel: string;
  payoutSummary: string;
  totalLabel: string;
  notice: string;
}> = {
  fr: {
    dailyLabel: "Gain journalier",
    timingLabel: "Versement",
    payoutSummary: "Capital + gains à l’échéance",
    totalLabel: "Gains totaux à l’échéance",
    notice: "À l’échéance, le capital et les gains totaux configurés seront crédités ensemble sur votre solde de gains.",
  },
  en: {
    dailyLabel: "Daily gain",
    timingLabel: "Payout",
    payoutSummary: "Capital + gains at maturity",
    totalLabel: "Total gains at maturity",
    notice: "At maturity, the principal and configured total gains are credited together to your earnings balance.",
  },
  ar: {
    dailyLabel: "الربح اليومي",
    timingLabel: "موعد الصرف",
    payoutSummary: "رأس المال + الأرباح عند الاستحقاق",
    totalLabel: "إجمالي الأرباح عند الاستحقاق",
    notice: "عند الاستحقاق، يُضاف رأس المال وإجمالي الأرباح المحدد معًا إلى رصيد الأرباح.",
  },
  zh: {
    dailyLabel: "每日收益",
    timingLabel: "发放时间",
    payoutSummary: "到期返还本金和收益",
    totalLabel: "到期总收益",
    notice: "周期结束时，本金和已配置的总收益将一起计入收益余额。",
  },
  es: {
    dailyLabel: "Ganancia diaria",
    timingLabel: "Pago",
    payoutSummary: "Capital + ganancias al vencimiento",
    totalLabel: "Ganancias totales al vencimiento",
    notice: "Al vencimiento, el capital y las ganancias totales configuradas se acreditan juntos en el saldo de ganancias.",
  },
  pt: {
    dailyLabel: "Ganho diário",
    timingLabel: "Pagamento",
    payoutSummary: "Capital + ganhos no vencimento",
    totalLabel: "Ganhos totais no vencimento",
    notice: "No vencimento, o capital e os ganhos totais configurados são creditados juntos no saldo de ganhos.",
  },
  de: {
    dailyLabel: "Tagesgewinn",
    timingLabel: "Auszahlung",
    payoutSummary: "Kapital + Ertrag bei Fälligkeit",
    totalLabel: "Gesamtertrag bei Fälligkeit",
    notice: "Bei Fälligkeit werden Kapital und konfigurierter Gesamtertrag gemeinsam dem Ertragsguthaben gutgeschrieben.",
  },
  sw: {
    dailyLabel: "Faida ya kila siku",
    timingLabel: "Malipo",
    payoutSummary: "Mtaji + faida mwisho wa mzunguko",
    totalLabel: "Jumla ya faida mwisho wa mzunguko",
    notice: "Mzunguko ukiisha, mtaji na jumla ya faida iliyowekwa vitaongezwa pamoja kwenye salio la mapato.",
  },
};
