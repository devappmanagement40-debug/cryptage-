import type { Lang } from "@/lib/locale-types";

export const PLACEMENT_PAYOUT_COPY: Record<Lang, {
  dailyLabel: string;
  timingLabel: string;
  payoutSummary: string;
  totalLabel: string;
  notice: string;
}> = {
  fr: {
    dailyLabel: "Gain journalier indicatif",
    timingLabel: "Versement",
    payoutSummary: "Capital + gains à l’échéance",
    totalLabel: "Gains totaux à l’échéance",
    notice: "Le gain journalier affiché est indicatif et n’est pas crédité chaque jour. À l’échéance, le capital et les gains totaux configurés seront crédités ensemble sur votre solde de gains.",
  },
  en: {
    dailyLabel: "Daily gain (indicative)",
    timingLabel: "Payout",
    payoutSummary: "Capital + gains at maturity",
    totalLabel: "Total gains at maturity",
    notice: "The displayed daily gain is informational and is not credited each day. At maturity, the principal and configured total gains are credited together to your earnings balance.",
  },
  ar: {
    dailyLabel: "الربح اليومي (للاسترشاد)",
    timingLabel: "موعد الصرف",
    payoutSummary: "رأس المال + الأرباح عند الاستحقاق",
    totalLabel: "إجمالي الأرباح عند الاستحقاق",
    notice: "الربح اليومي المعروض للمعلومات فقط ولا يُضاف يوميًا. عند الاستحقاق، يُضاف رأس المال وإجمالي الأرباح المحدد معًا إلى رصيد الأرباح.",
  },
  zh: {
    dailyLabel: "每日收益（仅供参考）",
    timingLabel: "发放时间",
    payoutSummary: "到期返还本金和收益",
    totalLabel: "到期总收益",
    notice: "显示的每日收益仅供参考，不会每天入账。周期结束时，本金和已配置的总收益将一起计入收益余额。",
  },
  es: {
    dailyLabel: "Ganancia diaria (indicativa)",
    timingLabel: "Pago",
    payoutSummary: "Capital + ganancias al vencimiento",
    totalLabel: "Ganancias totales al vencimiento",
    notice: "La ganancia diaria mostrada es informativa y no se acredita cada día. Al vencimiento, el capital y las ganancias totales configuradas se acreditan juntos en el saldo de ganancias.",
  },
  pt: {
    dailyLabel: "Ganho diário (indicativo)",
    timingLabel: "Pagamento",
    payoutSummary: "Capital + ganhos no vencimento",
    totalLabel: "Ganhos totais no vencimento",
    notice: "O ganho diário exibido é apenas informativo e não é creditado diariamente. No vencimento, o capital e os ganhos totais configurados são creditados juntos no saldo de ganhos.",
  },
  de: {
    dailyLabel: "Tagesgewinn (unverbindlich)",
    timingLabel: "Auszahlung",
    payoutSummary: "Kapital + Ertrag bei Fälligkeit",
    totalLabel: "Gesamtertrag bei Fälligkeit",
    notice: "Der angezeigte Tagesgewinn dient nur zur Information und wird nicht täglich gutgeschrieben. Bei Fälligkeit werden Kapital und konfigurierter Gesamtertrag gemeinsam dem Ertragsguthaben gutgeschrieben.",
  },
  sw: {
    dailyLabel: "Faida ya kila siku (makadirio)",
    timingLabel: "Malipo",
    payoutSummary: "Mtaji + faida mwisho wa mzunguko",
    totalLabel: "Jumla ya faida mwisho wa mzunguko",
    notice: "Faida ya kila siku inayoonyeshwa ni ya taarifa tu na hailipwi kila siku. Mzunguko ukiisha, mtaji na jumla ya faida iliyowekwa vitaongezwa pamoja kwenye salio la mapato.",
  },
};
