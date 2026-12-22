import type { Lang } from "@/lib/locale-types";

export const PLACEMENT_PAYOUT_COPY: Record<Lang, {
  timingLabel: string;
  timingValue: string;
  payoutSummary: string;
  totalLabel: string;
  variableTotalLabel: string;
  notice: string;
}> = {
  fr: {
    timingLabel: "Versement",
    timingValue: "Fin du cycle",
    payoutSummary: "Capital + gains à l’échéance",
    totalLabel: "Gains totaux à l’échéance",
    variableTotalLabel: "Gains totaux (% du capital)",
    notice: "À l’échéance, le capital et les gains totaux seront crédités ensemble sur votre solde de gains.",
  },
  en: {
    timingLabel: "Payout",
    timingValue: "At cycle end",
    payoutSummary: "Capital + gains at maturity",
    totalLabel: "Total gains at maturity",
    variableTotalLabel: "Total gains (% of capital)",
    notice: "At maturity, the principal and total gains are credited together to your earnings balance.",
  },
  ar: {
    timingLabel: "موعد الصرف",
    timingValue: "نهاية الدورة",
    payoutSummary: "رأس المال + الأرباح عند الاستحقاق",
    totalLabel: "إجمالي الأرباح عند الاستحقاق",
    variableTotalLabel: "إجمالي الأرباح (% من رأس المال)",
    notice: "عند الاستحقاق، يُضاف رأس المال وإجمالي الأرباح معًا إلى رصيد الأرباح.",
  },
  zh: {
    timingLabel: "发放时间",
    timingValue: "周期结束",
    payoutSummary: "到期返还本金和收益",
    totalLabel: "到期总收益",
    variableTotalLabel: "周期总收益（占本金百分比）",
    notice: "周期结束时，本金和总收益将一起计入收益余额。",
  },
  es: {
    timingLabel: "Pago",
    timingValue: "Al final del ciclo",
    payoutSummary: "Capital + ganancias al vencimiento",
    totalLabel: "Ganancias totales al vencimiento",
    variableTotalLabel: "Ganancias totales (% del capital)",
    notice: "Al vencimiento, el capital y las ganancias totales se acreditan juntos en el saldo de ganancias.",
  },
  pt: {
    timingLabel: "Pagamento",
    timingValue: "No fim do ciclo",
    payoutSummary: "Capital + ganhos no vencimento",
    totalLabel: "Ganhos totais no vencimento",
    variableTotalLabel: "Ganhos totais (% do capital)",
    notice: "No vencimento, o capital e os ganhos totais são creditados juntos no saldo de ganhos.",
  },
  de: {
    timingLabel: "Auszahlung",
    timingValue: "Am Zyklusende",
    payoutSummary: "Kapital + Ertrag bei Fälligkeit",
    totalLabel: "Gesamtertrag bei Fälligkeit",
    variableTotalLabel: "Gesamtertrag (% des Kapitals)",
    notice: "Bei Fälligkeit werden Kapital und Gesamtertrag gemeinsam dem Ertragsguthaben gutgeschrieben.",
  },
  sw: {
    timingLabel: "Malipo",
    timingValue: "Mwisho wa mzunguko",
    payoutSummary: "Mtaji + faida mwisho wa mzunguko",
    totalLabel: "Jumla ya faida mwisho wa mzunguko",
    variableTotalLabel: "Jumla ya faida (% ya mtaji)",
    notice: "Mzunguko ukiisha, mtaji na faida yote vitaongezwa pamoja kwenye salio la mapato.",
  },
};
