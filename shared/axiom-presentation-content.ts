import { z } from "zod";

export const AXIOM_PRESENTATION_LANGUAGES = ["fr", "en", "ar", "zh", "es", "pt", "de", "sw"] as const;
export type AxiomPresentationLanguage = (typeof AXIOM_PRESENTATION_LANGUAGES)[number];

export const AXIOM_PRESENTATION_ACCENTS = ["cyan", "lime", "blue"] as const;
export type AxiomPresentationAccent = (typeof AXIOM_PRESENTATION_ACCENTS)[number];

export type AxiomPresentationBlock =
  | { id: string; type: "lead" | "paragraph"; text: string }
  | { id: string; type: "heading"; title: string; accent: AxiomPresentationAccent }
  | { id: string; type: "benefit"; title: string; text: string; accent: AxiomPresentationAccent }
  | { id: string; type: "image"; url: string; caption: string }
  | { id: string; type: "divider" };

export interface AxiomPresentationLanguageContent {
  pageTitle: string;
  blocks: AxiomPresentationBlock[];
}

export type AxiomPresentationContent = Record<
  AxiomPresentationLanguage,
  AxiomPresentationLanguageContent
>;

const presentationId = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
const presentationText = z.string().max(6000);
const imageUrl = z.string().regex(/^\/uploads\/image-[a-f0-9]{40}\.(?:jpg|png|webp|gif)$/i);
const accent = z.enum(AXIOM_PRESENTATION_ACCENTS);

const presentationBlockSchema = z.discriminatedUnion("type", [
  z.object({ id: presentationId, type: z.literal("lead"), text: presentationText }).strict(),
  z.object({ id: presentationId, type: z.literal("paragraph"), text: presentationText }).strict(),
  z.object({ id: presentationId, type: z.literal("heading"), title: z.string().max(180), accent }).strict(),
  z.object({
    id: presentationId,
    type: z.literal("benefit"),
    title: z.string().max(180),
    text: presentationText,
    accent,
  }).strict(),
  z.object({
    id: presentationId,
    type: z.literal("image"),
    url: imageUrl.or(z.literal("")),
    caption: z.string().max(300),
  }).strict(),
  z.object({ id: presentationId, type: z.literal("divider") }).strict(),
]);

const languageContentSchema = z.object({
  pageTitle: z.string().trim().min(1).max(120),
  blocks: z.array(presentationBlockSchema).max(80),
}).strict().superRefine((value, context) => {
  const ids = new Set<string>();
  let imageCount = 0;
  value.blocks.forEach((block, index) => {
    if (ids.has(block.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Les identifiants de blocs doivent être uniques.",
        path: ["blocks", index, "id"],
      });
    }
    ids.add(block.id);
    if (block.type === "image") imageCount += 1;
  });
  if (imageCount > 20) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "La galerie peut contenir au maximum 20 images.",
      path: ["blocks"],
    });
  }
});

export const axiomPresentationContentSchema = z.object({
  fr: languageContentSchema,
  en: languageContentSchema,
  ar: languageContentSchema,
  zh: languageContentSchema,
  es: languageContentSchema.default(() => DEFAULT_AXIOM_PRESENTATION_CONTENT.es),
  pt: languageContentSchema.default(() => DEFAULT_AXIOM_PRESENTATION_CONTENT.pt),
  de: languageContentSchema.default(() => DEFAULT_AXIOM_PRESENTATION_CONTENT.de),
  sw: languageContentSchema.default(() => DEFAULT_AXIOM_PRESENTATION_CONTENT.sw),
}).strict();

export const AXIOM_PRESENTATION: Record<AxiomPresentationLanguage, {
  cardTitle: string;
  pageTitle: string;
  excerpt: string;
  lead: string;
  sections: { title: string; text: string }[];
  openLabel: string;
  backLabel: string;
}> = {
  fr: {
    cardTitle: "Présentation de BIT CAPITAL",
    pageTitle: "BIT CAPITAL — Présentation",
    excerpt: "Découvrez une plateforme d’investissement en ligne qui réunit les offres, le suivi du compte et un programme de parrainage complémentaire.",
    lead: "BIT CAPITAL est une plateforme d’investissement en ligne qui place la découverte et le suivi des offres au cœur de l’expérience. Depuis un même espace, les membres peuvent consulter les informations disponibles, suivre l’activité de leur compte et accéder à un programme de parrainage distinct et complémentaire.",
    sections: [
      {
        title: "Des offres à examiner en détail",
        text: "Les offres proposées peuvent être liées aux actions, aux crypto-actifs et à d’autres catégories d’actifs. Chacune possède ses propres prix, durée, conditions et modalités. La valeur des actifs peut évoluer à la hausse comme à la baisse : tout investissement comporte un risque et aucun rendement n’est garanti.",
      },
      {
        title: "Un espace pour suivre son activité",
        text: "Depuis leur compte, les membres peuvent consulter leurs soldes, retrouver leurs achats et opérations passées et suivre les informations associées à chaque offre. Les dépôts, les achats et les demandes de retrait sont soumis aux règles et aux conditions affichées sur la plateforme. Ces outils donnent des repères sur l’activité, sans préjuger des résultats futurs.",
      },
      {
        title: "Un programme de parrainage complémentaire",
        text: "BIT CAPITAL propose également un programme de parrainage organisé sur quatre niveaux. Les membres peuvent partager leur lien d’invitation et consulter les indicateurs de leur réseau. Les éventuelles commissions dépendent des conditions en vigueur et des opérations éligibles. Le parrainage reste distinct de l’investissement : une invitation ne garantit ni inscription, ni commission, ni gain.",
      },
      {
        title: "Décider en connaissance de cause",
        text: "Avant de poursuivre, examinez le prix, la durée, les conditions, les frais éventuels et les modalités de retrait propres à l’offre. Évaluez les risques et votre situation financière; n’engagez que des sommes dont vous pouvez supporter la perte ou l’indisponibilité. Si un point reste flou, demandez des précisions avant d’agir.",
      },
      {
        title: "Une expérience conçue pour avancer avec méthode",
        text: "BIT CAPITAL réunit la consultation des offres, le suivi du compte et des outils de parrainage dans un même espace en ligne. Chacun peut découvrir les fonctionnalités, comparer les informations présentées et avancer à son rythme. La décision d’investir ou de partager une invitation vous appartient.",
      },
    ],
    openLabel: "Lire la présentation",
    backLabel: "Retour",
  },
  en: {
    cardTitle: "About BIT CAPITAL",
    pageTitle: "BIT CAPITAL — Company profile",
    excerpt: "Explore an online investment platform that brings offers, account tracking and a complementary referral program together.",
    lead: "BIT CAPITAL is an online investment platform built around exploring offers and following account activity. In one place, members can review the information available, track their account and access a separate, complementary referral program.",
    sections: [
      {
        title: "Offers to examine in detail",
        text: "Available offers may be linked to stocks, crypto-assets and other asset categories. Each offer has its own price, duration, terms and procedures. Asset values can rise or fall: every investment carries risk, and no return is guaranteed.",
      },
      {
        title: "A space to follow your activity",
        text: "From their account, members can review balances, find past purchases and transactions, and follow the information associated with each offer. Deposits, purchases and withdrawal requests are subject to the rules and terms shown on the platform. These tools provide a record of activity; they do not predict future results.",
      },
      {
        title: "A complementary referral program",
        text: "BIT CAPITAL also offers a referral program structured across four levels. Members can share an invitation link and review indicators about their network. Any commissions depend on the applicable terms and eligible activity. Referrals remain separate from investing: an invitation guarantees neither a sign-up nor a commission or financial gain.",
      },
      {
        title: "Make informed decisions",
        text: "Before proceeding, review the offer’s price, duration, terms, possible fees and withdrawal conditions. Consider the risks and your financial circumstances; only commit funds whose loss or unavailability you can withstand. If anything is unclear, seek clarification before acting.",
      },
      {
        title: "An experience designed for thoughtful progress",
        text: "BIT CAPITAL brings offer information, account tracking and referral tools together in one online space. Members can explore the features, compare the information presented and move at their own pace. The decision to invest or share an invitation remains yours.",
      },
    ],
    openLabel: "Read the overview",
    backLabel: "Back",
  },
  ar: {
    cardTitle: "نبذة عن BIT CAPITAL",
    pageTitle: "BIT CAPITAL — نبذة عن الشركة",
    excerpt: "تعرّف على منصة للاستثمار عبر الإنترنت تجمع بين استعراض العروض ومتابعة الحساب وبرنامج إحالة تكميلي.",
    lead: "BIT CAPITAL منصة للاستثمار عبر الإنترنت تضع استعراض العروض ومتابعة نشاط الحساب في صميم التجربة. ومن خلال مساحة واحدة، يمكن للأعضاء الاطلاع على المعلومات المتاحة ومتابعة حساباتهم والوصول إلى برنامج إحالة مستقل ومكمّل للاستثمار.",
    sections: [
      {
        title: "عروض تستحق الدراسة",
        text: "قد ترتبط العروض المتاحة بالأسهم أو الأصول المشفّرة أو فئات أخرى من الأصول. ولكل عرض سعره ومدته وشروطه وإجراءاته الخاصة. قد ترتفع قيمة الأصول أو تنخفض؛ وكل استثمار ينطوي على مخاطر ولا يوجد عائد مضمون.",
      },
      {
        title: "مساحة لمتابعة نشاطك",
        text: "يمكن للأعضاء مراجعة أرصدتهم والاطلاع على مشترياتهم وعملياتهم السابقة ومتابعة المعلومات المرتبطة بكل عرض. تخضع الإيداعات والمشتريات وطلبات السحب للقواعد والشروط المعروضة على المنصة. تساعد هذه الأدوات على تتبع النشاط، لكنها لا تتنبأ بالنتائج المستقبلية.",
      },
      {
        title: "برنامج إحالة تكميلي",
        text: "توفّر BIT CAPITAL أيضًا برنامج إحالة منظّمًا على أربعة مستويات. يمكن للأعضاء مشاركة رابط الدعوة ومراجعة مؤشرات شبكتهم. وتعتمد أي عمولات محتملة على الشروط السارية والعمليات المؤهلة. تظل الإحالة منفصلة عن الاستثمار؛ فالدعوة لا تضمن التسجيل أو العمولة أو تحقيق مكسب مالي.",
      },
      {
        title: "اتخاذ القرار عن معرفة",
        text: "قبل المتابعة، راجع سعر العرض ومدته وشروطه والرسوم المحتملة وشروط السحب. قيّم المخاطر ووضعك المالي، ولا تستخدم إلا أموالًا يمكنك تحمّل خسارتها أو عدم توفرها. إذا بقي أي أمر غير واضح، فاطلب توضيحًا قبل اتخاذ أي إجراء.",
      },
      {
        title: "تجربة تساعدك على التقدّم بتأنٍ",
        text: "تجمع BIT CAPITAL معلومات العروض ومتابعة الحساب وأدوات الإحالة في مساحة واحدة عبر الإنترنت. يستطيع كل عضو استكشاف الميزات ومقارنة المعلومات المعروضة والتقدّم بالسرعة المناسبة له. ويظل قرار الاستثمار أو مشاركة الدعوة قرارك وحدك.",
      },
    ],
    openLabel: "اقرأ النبذة",
    backLabel: "رجوع",
  },
  zh: {
    cardTitle: "BIT CAPITAL 简介",
    pageTitle: "BIT CAPITAL — 企业简介",
    excerpt: "了解一个集投资项目浏览、账户跟踪和辅助推荐计划于一体的在线平台。",
    lead: "BIT CAPITAL 是一个在线投资平台，重点在于了解可用项目并跟踪账户活动。会员可以在同一空间查看相关信息、跟踪账户，并使用与投资相互独立且起补充作用的推荐计划。",
    sections: [
      {
        title: "仔细了解每项项目",
        text: "可用项目可能与股票、加密资产或其他资产类别相关。每项项目都有自己的价格、期限、条款和办理方式。资产价值可能上涨也可能下跌；任何投资都有风险，收益不作保证。",
      },
      {
        title: "集中跟踪账户活动",
        text: "会员可以查看账户余额、查找以往的购买和交易，并了解与每项项目相关的信息。存款、购买和提款申请均受平台所示规则和条款约束。这些工具帮助记录活动，不代表或预测未来结果。",
      },
      {
        title: "辅助性的推荐计划",
        text: "BIT CAPITAL 还提供一个分为四个层级的推荐计划。会员可以分享邀请链接并查看其网络相关指标。任何可能的佣金均取决于适用条款和符合条件的活动。推荐计划与投资相互独立；邀请他人并不保证注册、佣金或财务收益。",
      },
      {
        title: "在充分了解后作出决定",
        text: "继续操作前，请查看项目价格、期限、条款、可能产生的费用和提款条件。结合风险和自身财务状况作出判断；只投入能够承受损失或暂时无法使用的资金。如有任何疑问，请先寻求说明再采取行动。",
      },
      {
        title: "帮助会员有计划地前进",
        text: "BIT CAPITAL 将项目资料、账户跟踪和推荐工具集中在一个在线空间。会员可以了解各项功能、比较所展示的信息，并按照自己的节奏使用平台。是否投资或分享邀请链接，由会员自行决定。",
      },
    ],
    openLabel: "阅读简介",
    backLabel: "返回",
  },
  es: {
    cardTitle: "Acerca de BIT CAPITAL",
    pageTitle: "BIT CAPITAL — Perfil de la empresa",
    excerpt: "Conozca una plataforma de inversión en línea que reúne ofertas, seguimiento de cuenta y un programa de referidos complementario.",
    lead: "BIT CAPITAL es una plataforma de inversión en línea centrada en explorar ofertas y seguir la actividad de la cuenta. Desde un mismo espacio, los miembros pueden consultar la información disponible, hacer seguimiento de su cuenta y acceder a un programa de referidos independiente y complementario.",
    sections: [
      {
        title: "Ofertas que conviene analizar",
        text: "Las ofertas disponibles pueden estar relacionadas con acciones, criptoactivos y otras categorías de activos. Cada oferta tiene su propio precio, duración, condiciones y procedimientos. El valor de los activos puede subir o bajar: toda inversión implica riesgos y no se garantiza ningún rendimiento.",
      },
      {
        title: "Un espacio para seguir su actividad",
        text: "Desde su cuenta, los miembros pueden consultar sus saldos, encontrar compras y operaciones anteriores y seguir la información asociada a cada oferta. Los depósitos, las compras y las solicitudes de retiro están sujetos a las reglas y condiciones indicadas en la plataforma. Estas herramientas permiten consultar la actividad, pero no predicen resultados futuros.",
      },
      {
        title: "Un programa de referidos complementario",
        text: "BIT CAPITAL también ofrece un programa de referidos estructurado en cuatro niveles. Los miembros pueden compartir su enlace de invitación y consultar indicadores de su red. Las posibles comisiones dependen de las condiciones vigentes y de las operaciones que cumplan los requisitos. Los referidos son independientes de la inversión: una invitación no garantiza registros, comisiones ni ganancias.",
      },
      {
        title: "Decidir con información",
        text: "Antes de continuar, revise el precio, la duración, las condiciones, los posibles gastos y las reglas de retiro de cada oferta. Evalúe los riesgos y su situación financiera; comprometa únicamente fondos cuya pérdida o indisponibilidad pueda asumir. Si algo no está claro, solicite más información antes de actuar.",
      },
      {
        title: "Una experiencia para avanzar con criterio",
        text: "BIT CAPITAL reúne la consulta de ofertas, el seguimiento de la cuenta y las herramientas de referidos en un mismo espacio en línea. Cada persona puede explorar las funciones, comparar la información disponible y avanzar a su propio ritmo. La decisión de invertir o compartir una invitación es suya.",
      },
    ],
    openLabel: "Leer la presentación",
    backLabel: "Volver",
  },
  pt: {
    cardTitle: "Sobre a BIT CAPITAL",
    pageTitle: "BIT CAPITAL — Perfil da empresa",
    excerpt: "Conheça uma plataforma de investimento online que reúne ofertas, acompanhamento da conta e um programa de indicação complementar.",
    lead: "A BIT CAPITAL é uma plataforma de investimento online centrada na consulta de ofertas e no acompanhamento da atividade da conta. Num único espaço, os membros podem consultar as informações disponíveis, acompanhar a conta e aceder a um programa de indicação distinto e complementar.",
    sections: [
      {
        title: "Ofertas para analisar com atenção",
        text: "As ofertas disponíveis podem estar relacionadas com ações, criptoativos e outras categorias de ativos. Cada oferta tem o seu preço, prazo, condições e procedimentos. O valor dos ativos pode subir ou descer: todo o investimento envolve risco e não há rendimentos garantidos.",
      },
      {
        title: "Um espaço para acompanhar a atividade",
        text: "Na sua conta, os membros podem consultar os saldos, encontrar compras e operações anteriores e acompanhar as informações associadas a cada oferta. Os depósitos, as compras e os pedidos de levantamento estão sujeitos às regras e condições indicadas na plataforma. Estas ferramentas ajudam a consultar a atividade, mas não antecipam resultados futuros.",
      },
      {
        title: "Um programa de indicação complementar",
        text: "A BIT CAPITAL também disponibiliza um programa de indicação organizado em quatro níveis. Os membros podem partilhar o seu link de convite e consultar indicadores da sua rede. As eventuais comissões dependem das condições em vigor e das operações elegíveis. A indicação é distinta do investimento: um convite não garante inscrição, comissão ou ganho financeiro.",
      },
      {
        title: "Decidir com informação",
        text: "Antes de avançar, analise o preço, o prazo, as condições, os custos eventuais e as regras de levantamento da oferta. Avalie os riscos e a sua situação financeira; comprometa apenas valores cuja perda ou indisponibilidade consiga suportar. Se algo não estiver claro, peça esclarecimentos antes de agir.",
      },
      {
        title: "Uma experiência para avançar com método",
        text: "A BIT CAPITAL reúne a consulta de ofertas, o acompanhamento da conta e ferramentas de indicação num único espaço online. Cada pessoa pode explorar as funcionalidades, comparar as informações disponíveis e avançar ao seu ritmo. A decisão de investir ou partilhar um convite é sua.",
      },
    ],
    openLabel: "Ler a apresentação",
    backLabel: "Voltar",
  },
  de: {
    cardTitle: "Über BIT CAPITAL",
    pageTitle: "BIT CAPITAL — Unternehmensprofil",
    excerpt: "Lernen Sie eine Online-Investmentplattform kennen, die Angebote, Kontoverfolgung und ein ergänzendes Empfehlungsprogramm verbindet.",
    lead: "BIT CAPITAL ist eine Online-Investmentplattform, bei der das Erkunden von Angeboten und die Übersicht über die Kontoaktivität im Mittelpunkt stehen. In einem Bereich können Mitglieder verfügbare Informationen einsehen, ihr Konto verfolgen und ein eigenständiges, ergänzendes Empfehlungsprogramm nutzen.",
    sections: [
      {
        title: "Angebote sorgfältig prüfen",
        text: "Die verfügbaren Angebote können sich auf Aktien, Krypto-Assets und weitere Anlageklassen beziehen. Jedes Angebot hat eigene Preise, Laufzeiten, Bedingungen und Abläufe. Der Wert von Vermögenswerten kann steigen oder fallen: Jede Anlage ist mit Risiken verbunden, und eine Rendite wird nicht garantiert.",
      },
      {
        title: "Die eigene Aktivität im Blick behalten",
        text: "Mitglieder können in ihrem Konto Guthaben einsehen, frühere Käufe und Vorgänge finden und Informationen zu den einzelnen Angeboten verfolgen. Einzahlungen, Käufe und Auszahlungsanträge unterliegen den auf der Plattform angezeigten Regeln und Bedingungen. Diese Funktionen dokumentieren Aktivitäten, sagen aber keine künftigen Ergebnisse voraus.",
      },
      {
        title: "Ein ergänzendes Empfehlungsprogramm",
        text: "BIT CAPITAL bietet außerdem ein Empfehlungsprogramm mit vier Ebenen. Mitglieder können ihren Einladungslink teilen und Kennzahlen zu ihrem Netzwerk einsehen. Mögliche Provisionen richten sich nach den geltenden Bedingungen und den berechtigten Vorgängen. Empfehlungen sind von Anlagen getrennt: Eine Einladung garantiert weder eine Registrierung noch eine Provision oder einen finanziellen Gewinn.",
      },
      {
        title: "Informierte Entscheidungen treffen",
        text: "Prüfen Sie vor dem nächsten Schritt den Preis, die Laufzeit, die Bedingungen, mögliche Gebühren und die Auszahlungsregeln des Angebots. Berücksichtigen Sie die Risiken und Ihre finanzielle Situation; setzen Sie nur Mittel ein, deren Verlust oder Nichtverfügbarkeit Sie tragen können. Wenn etwas unklar ist, holen Sie vor dem Handeln weitere Informationen ein.",
      },
      {
        title: "Mit Überblick und eigenem Tempo vorankommen",
        text: "BIT CAPITAL bündelt Angebotsinformationen, Kontoverfolgung und Empfehlungsfunktionen in einem Online-Bereich. Mitglieder können die Funktionen erkunden, Angaben vergleichen und in ihrem eigenen Tempo vorgehen. Die Entscheidung, zu investieren oder eine Einladung zu teilen, liegt bei Ihnen.",
      },
    ],
    openLabel: "Profil lesen",
    backLabel: "Zurück",
  },
  sw: {
    cardTitle: "Kuhusu BIT CAPITAL",
    pageTitle: "BIT CAPITAL — Wasifu wa kampuni",
    excerpt: "Fahamu jukwaa la uwekezaji mtandaoni linalounganisha ofa, ufuatiliaji wa akaunti na mpango wa rufaa wa ziada.",
    lead: "BIT CAPITAL ni jukwaa la uwekezaji mtandaoni linaloweka uchunguzi wa ofa na ufuatiliaji wa shughuli za akaunti mbele. Katika sehemu moja, wanachama wanaweza kusoma taarifa zilizopo, kufuatilia akaunti zao na kutumia mpango wa rufaa ulio tofauti na unaosaidia uwekezaji.",
    sections: [
      {
        title: "Chunguza kila ofa kwa makini",
        text: "Ofa zinazopatikana zinaweza kuhusiana na hisa, mali za crypto na aina nyingine za mali. Kila ofa ina bei, muda, masharti na taratibu zake. Thamani ya mali inaweza kupanda au kushuka: kila uwekezaji una hatari na hakuna faida inayohakikishwa.",
      },
      {
        title: "Fuatilia shughuli zako",
        text: "Wanachama wanaweza kuona salio la akaunti, kupata taarifa za ununuzi na miamala ya awali, na kufuatilia maelezo yanayohusiana na kila ofa. Amana, ununuzi na maombi ya kutoa fedha hufuata kanuni na masharti yanayoonyeshwa kwenye jukwaa. Zana hizi husaidia kuona shughuli zilizofanyika lakini hazitabiri matokeo ya baadaye.",
      },
      {
        title: "Mpango wa rufaa wa ziada",
        text: "BIT CAPITAL pia ina mpango wa rufaa wenye ngazi nne. Wanachama wanaweza kushiriki kiungo cha mwaliko na kuona viashiria vya mtandao wao. Kamisheni zozote hutegemea masharti yanayotumika na shughuli zinazostahili. Rufaa ni tofauti na uwekezaji: mwaliko hauhakikishi usajili, kamisheni au faida ya kifedha.",
      },
      {
        title: "Fanya uamuzi ukiwa umeelewa",
        text: "Kabla ya kuendelea, soma bei, muda, masharti, ada zinazoweza kuwepo na taratibu za kutoa fedha za ofa. Fikiria hatari na hali yako ya kifedha; tumia tu fedha ambazo unaweza kuvumilia kupoteza au kutoweza kutumia kwa muda. Ikiwa jambo haliko wazi, omba maelezo kabla ya kuchukua hatua.",
      },
      {
        title: "Songa mbele kwa mpango wako",
        text: "BIT CAPITAL huweka pamoja taarifa za ofa, ufuatiliaji wa akaunti na zana za rufaa katika sehemu moja ya mtandaoni. Wanachama wanaweza kuchunguza vipengele, kulinganisha taarifa na kuendelea kwa kasi yao wenyewe. Uamuzi wa kuwekeza au kushiriki mwaliko ni wako.",
      },
    ],
    openLabel: "Soma wasifu",
    backLabel: "Rudi",
  },
};

function defaultBlocks(language: AxiomPresentationLanguage): AxiomPresentationBlock[] {
  const copy = AXIOM_PRESENTATION[language];
  const accents: AxiomPresentationAccent[] = ["blue", "cyan", "lime", "blue", "cyan"];
  const blocks: AxiomPresentationBlock[] = [
    { id: `intro-${language}`, type: "lead", text: copy.lead },
  ];
  copy.sections.forEach((section, index) => {
    blocks.push({
      id: `heading-${language}-${index + 1}`,
      type: "heading",
      title: section.title,
      accent: accents[index % accents.length],
    });
    blocks.push({
      id: `body-${language}-${index + 1}`,
      type: "paragraph",
      text: section.text,
    });
  });
  return blocks;
}

export const DEFAULT_AXIOM_PRESENTATION_CONTENT: AxiomPresentationContent = {
  fr: { pageTitle: AXIOM_PRESENTATION.fr.pageTitle, blocks: defaultBlocks("fr") },
  en: { pageTitle: AXIOM_PRESENTATION.en.pageTitle, blocks: defaultBlocks("en") },
  ar: { pageTitle: AXIOM_PRESENTATION.ar.pageTitle, blocks: defaultBlocks("ar") },
  zh: { pageTitle: AXIOM_PRESENTATION.zh.pageTitle, blocks: defaultBlocks("zh") },
  es: { pageTitle: AXIOM_PRESENTATION.es.pageTitle, blocks: defaultBlocks("es") },
  pt: { pageTitle: AXIOM_PRESENTATION.pt.pageTitle, blocks: defaultBlocks("pt") },
  de: { pageTitle: AXIOM_PRESENTATION.de.pageTitle, blocks: defaultBlocks("de") },
  sw: { pageTitle: AXIOM_PRESENTATION.sw.pageTitle, blocks: defaultBlocks("sw") },
};

export function parseAxiomPresentationContent(value: unknown): AxiomPresentationContent {
  let candidate = value;
  if (typeof candidate === "string") {
    try {
      candidate = JSON.parse(candidate);
    } catch {
      return DEFAULT_AXIOM_PRESENTATION_CONTENT;
    }
  }
  const parsed = axiomPresentationContentSchema.safeParse(candidate);
  return parsed.success ? parsed.data : DEFAULT_AXIOM_PRESENTATION_CONTENT;
}
