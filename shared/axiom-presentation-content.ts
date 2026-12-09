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
    lead: "BIT CAPITAL est une plateforme en ligne consacrée à l’investissement et au suivi de l’activité des membres. Elle permet de consulter différentes offres, d’en examiner les conditions et de retrouver les informations de son compte au même endroit. Un programme de parrainage sur quatre niveaux complète cette offre sans se substituer à l’investissement. Cette présentation explique les principaux repères de la plateforme et les points à vérifier avant toute décision.",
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
    lead: "BIT CAPITAL is an online investment platform focused on exploring offers and following member account activity. Members can review different offers, examine their terms and find account information in one place. A four-level referral program complements the platform without replacing investing. This overview explains the main features and the points members should review before making a decision.",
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
    lead: "BIT CAPITAL منصة عبر الإنترنت تركز على الاستثمار ومتابعة نشاط حسابات الأعضاء. يمكن للأعضاء استعراض عروض مختلفة وفهم شروطها والرجوع إلى معلومات حساباتهم من مساحة واحدة. ويكمّل برنامج الإحالة المكوّن من أربعة مستويات خدمات المنصة من دون أن يحل محل الاستثمار. يوضح هذا العرض أبرز وظائف المنصة والنقاط التي ينبغي مراجعتها قبل اتخاذ أي قرار.",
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
    lead: "BIT CAPITAL 是一个在线投资平台，专注于了解投资项目并跟踪会员账户活动。会员可以在同一空间查看不同项目、了解相关条款并查询账户信息。四级推荐计划是平台的补充功能，不会取代投资。本简介说明平台的主要功能，并列出会员在作出决定前应核对的信息。",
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
    lead: "BIT CAPITAL es una plataforma en línea dedicada a la inversión y al seguimiento de la actividad de los miembros. Permite consultar distintas ofertas, revisar sus condiciones y encontrar la información de la cuenta en un mismo espacio. Un programa de referidos de cuatro niveles complementa la plataforma, pero no sustituye la inversión. Esta presentación explica sus funciones principales y los aspectos que conviene revisar antes de decidir.",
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
    lead: "A BIT CAPITAL é uma plataforma online dedicada ao investimento e ao acompanhamento da atividade dos membros. Permite consultar diferentes ofertas, analisar as respetivas condições e encontrar as informações da conta num só espaço. Um programa de indicação com quatro níveis complementa a plataforma, mas não substitui o investimento. Esta apresentação explica as principais funcionalidades e os pontos a verificar antes de tomar uma decisão.",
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
    lead: "BIT CAPITAL ist eine Online-Plattform für Investments und die Übersicht über die Kontoaktivität. Mitglieder können verschiedene Angebote einsehen, deren Bedingungen prüfen und Kontoinformationen an einem Ort finden. Ein Empfehlungsprogramm mit vier Ebenen ergänzt die Plattform, ersetzt aber keine Anlage. Dieses Profil erläutert die wichtigsten Funktionen und nennt Punkte, die vor einer Entscheidung geprüft werden sollten.",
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
    lead: "BIT CAPITAL ni jukwaa la mtandaoni linalohusu uwekezaji na ufuatiliaji wa shughuli za akaunti za wanachama. Wanachama wanaweza kuona ofa tofauti, kusoma masharti yake na kupata taarifa za akaunti katika sehemu moja. Mpango wa rufaa wa ngazi nne unaongezea huduma za jukwaa lakini hauchukui nafasi ya uwekezaji. Utangulizi huu unaeleza vipengele muhimu na mambo ya kukagua kabla ya kufanya uamuzi.",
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

const EXTENDED_PRESENTATION_SECTIONS: Record<
  AxiomPresentationLanguage,
  { title: string; text: string }[]
> = {
  fr: [
    {
      title: "Comparer les éléments avant de choisir",
      text: "Une offre ne se résume pas à son intitulé. Prenez le temps de lire les informations présentées et de comparer, lorsque cela est possible, le prix, la durée, les conditions d’accès, les frais éventuels et les modalités de retrait. Ces paramètres peuvent différer d’une offre à l’autre. Fiez-vous aux conditions affichées au moment de votre décision et posez vos questions avant de confirmer une opération si un point important reste incertain.",
    },
    {
      title: "Lire l’historique avec discernement",
      text: "Les soldes, achats et opérations visibles dans l’espace membre aident à suivre les mouvements enregistrés sur le compte. Consultez les dates, les statuts et les détails associés; gardez toutefois à l’esprit qu’un historique décrit des opérations passées. Il ne prédit ni la valeur future d’un actif, ni le résultat d’une offre, ni le délai ou l’issue d’une demande de retrait. En cas d’écart, vérifiez d’abord les informations de l’opération concernée.",
    },
    {
      title: "Le parrainage reste distinct de l’investissement",
      text: "Le lien personnel permet de présenter la plateforme et de suivre les indicateurs de réseau disponibles. L’organisation sur quatre niveaux décrit la structure du programme; elle ne crée pas automatiquement un droit à commission. Les éventuelles commissions dépendent des règles en vigueur et des opérations éligibles. Présentez le fonctionnement avec exactitude, sans promettre de gains et sans laisser entendre qu’une invitation oblige quelqu’un à s’inscrire ou à investir.",
    },
    {
      title: "Gérer le risque selon sa situation",
      text: "Avant toute décision, demandez-vous si vous pouvez supporter une perte ou une période pendant laquelle les fonds ne seraient pas disponibles. Évitez d’engager l’argent nécessaire au logement, à l’alimentation, aux soins, au remboursement de dettes ou à d’autres dépenses essentielles. Ne vous endettez pas pour investir et ne prenez pas une décision sous la pression d’un message, d’une invitation ou d’une urgence. La prudence commence par une évaluation réaliste de votre budget.",
    },
    {
      title: "Des informations utiles, sans promesse de résultat",
      text: "BIT CAPITAL met à disposition des informations sur les offres et des outils de suivi du compte afin d’aider les membres à comprendre leur activité. Les textes, indicateurs ou montants affichés ne garantissent pas une performance et ne constituent pas une recommandation personnalisée. Les actifs peuvent évoluer défavorablement et le capital engagé peut perdre de la valeur. Prenez le temps de lire les conditions, décidez librement et demandez des précisions si une information reste incomprise.",
    },
  ],
  en: [
    {
      title: "Compare the details before choosing",
      text: "An offer is more than its title. Take time to review the information provided and, where possible, compare its price, duration, access terms, possible fees and withdrawal conditions. These details can differ from one offer to another. Base your decision on the terms displayed at that time, and ask questions before confirming an action if an important point is still uncertain.",
    },
    {
      title: "Read account history in context",
      text: "Balances, purchases and transactions shown in the member area help you follow activity recorded on your account. Check dates, statuses and related details, while remembering that a history describes past activity. It does not predict an asset’s future value, the outcome of an offer, or the timing or result of a withdrawal request. If something appears inconsistent, first review the details of the specific transaction.",
    },
    {
      title: "Referrals remain separate from investing",
      text: "A personal link lets members introduce the platform and review available network indicators. The four-level structure describes how the referral program is organized; it does not automatically create a right to commission. Any commissions depend on current rules and eligible activity. Explain the program accurately, without promising earnings or suggesting that an invitation obliges anyone to register or invest.",
    },
    {
      title: "Manage risk within your circumstances",
      text: "Before making a decision, consider whether you could withstand a loss or a period when funds are unavailable. Avoid committing money needed for housing, food, healthcare, debt payments or other essential expenses. Do not borrow to invest or decide under pressure from a message, invitation or artificial urgency. Prudence starts with an honest assessment of your budget and financial situation.",
    },
    {
      title: "Useful information, not a promise of results",
      text: "BIT CAPITAL provides offer information and account-tracking tools to help members understand their activity. Displayed text, indicators and amounts do not guarantee performance or constitute personalized advice. Assets may move against you, and invested capital can lose value. Take time to read the terms, make your own decision and ask for clarification whenever important information is unclear.",
    },
  ],
  ar: [
    {
      title: "قارن التفاصيل قبل الاختيار",
      text: "لا يقتصر العرض على اسمه فقط. خصص وقتًا لمراجعة المعلومات المعروضة ومقارنة السعر والمدة وشروط الانضمام والرسوم المحتملة وشروط السحب متى توفرت هذه التفاصيل. قد تختلف الشروط من عرض إلى آخر. اعتمد على المعلومات المعروضة وقت اتخاذ القرار، واطلب توضيحًا قبل تأكيد أي عملية إذا بقيت نقطة مهمة غير واضحة.",
    },
    {
      title: "اقرأ سجل الحساب ضمن سياقه",
      text: "تساعد الأرصدة والمشتريات والعمليات الظاهرة في مساحة العضو على متابعة النشاط المسجل في الحساب. راجع التواريخ والحالات والتفاصيل المرتبطة، مع تذكّر أن السجل يصف عمليات سابقة فقط. فهو لا يتنبأ بالقيمة المستقبلية للأصل أو بنتيجة العرض أو بموعد طلب السحب أو نتيجته. إذا لاحظت اختلافًا، فتحقق أولًا من تفاصيل العملية المعنية.",
    },
    {
      title: "الإحالة منفصلة عن الاستثمار",
      text: "يتيح الرابط الشخصي للأعضاء التعريف بالمنصة ومراجعة مؤشرات الشبكة المتاحة. ويشرح التنظيم على أربعة مستويات بنية برنامج الإحالة، لكنه لا ينشئ تلقائيًا حقًا في العمولة. وتعتمد أي عمولات محتملة على القواعد السارية والعمليات المؤهلة. اشرح البرنامج بدقة من دون الوعد بأرباح أو الإيحاء بأن الدعوة تلزم أي شخص بالتسجيل أو الاستثمار.",
    },
    {
      title: "أدر المخاطر بما يناسب وضعك",
      text: "قبل اتخاذ القرار، فكّر في قدرتك على تحمّل الخسارة أو فترة لا تتوفر خلالها الأموال. تجنب استخدام الأموال اللازمة للسكن أو الطعام أو الرعاية الصحية أو سداد الديون أو النفقات الأساسية الأخرى. لا تقترض من أجل الاستثمار، ولا تتخذ قرارًا تحت ضغط رسالة أو دعوة أو استعجال مصطنع. تبدأ الحيطة بتقييم واقعي لميزانيتك ووضعك المالي.",
    },
    {
      title: "معلومات مفيدة من دون وعد بالنتائج",
      text: "توفّر BIT CAPITAL معلومات عن العروض وأدوات لمتابعة الحساب لمساعدة الأعضاء على فهم نشاطهم. لا تضمن النصوص أو المؤشرات أو المبالغ المعروضة أداءً معينًا، ولا تُعد توصية شخصية. قد تتحرك قيمة الأصول في اتجاه غير ملائم وقد يخسر رأس المال المستثمر جزءًا من قيمته أو كله. اقرأ الشروط، واتخذ قرارك بنفسك، واطلب التوضيح عند غموض أي معلومة مهمة.",
    },
  ],
  zh: [
    {
      title: "选择前先比较具体条件",
      text: "了解一项项目不能只看名称。请仔细阅读所提供的信息，并在条件允许时比较价格、期限、参与条件、可能产生的费用和提款规则。不同项目的具体条件可能并不相同。请以作出决定时平台展示的条款为依据；如果重要内容仍不清楚，应先询问，再确认操作。",
    },
    {
      title: "结合背景查看账户记录",
      text: "会员页面显示的余额、购买和交易记录可以帮助跟踪账户已记录的活动。请查看日期、状态和相关详情，同时记住，历史记录只说明过去发生的事情。它不能预测资产未来的价值、项目结果，也不能保证提款申请的处理时间或结果。如果发现信息不一致，请先核对相关交易的具体内容。",
    },
    {
      title: "推荐计划与投资相互独立",
      text: "个人邀请链接可用于介绍平台，并查看页面提供的网络指标。四个层级说明了推荐计划的组织方式，但不会自动产生佣金权利。可能产生的佣金取决于现行规则和符合条件的活动。请准确说明计划内容，不要承诺收益，也不要暗示受邀者必须注册或投资。",
    },
    {
      title: "根据自身情况管理风险",
      text: "作出决定前，请考虑自己能否承受损失，或资金暂时无法使用的情况。不要投入用于住房、食品、医疗、偿还债务或其他必要开支的资金。不要借钱投资，也不要因为消息、邀请或人为制造的紧迫感而仓促决定。审慎行动应从客观评估自己的预算和财务状况开始。",
    },
    {
      title: "提供信息，不承诺结果",
      text: "BIT CAPITAL 提供项目资料和账户跟踪工具，帮助会员了解自己的账户活动。页面上的文字、指标和金额不保证投资表现，也不构成个性化建议。资产可能出现不利变化，投入的资金可能贬值或全部损失。请仔细阅读条款，自行作出决定；遇到重要信息不明确时，先寻求解释。",
    },
  ],
  es: [
    {
      title: "Compare los detalles antes de elegir",
      text: "Una oferta no se define únicamente por su nombre. Dedique tiempo a revisar la información disponible y, cuando sea posible, compare el precio, la duración, las condiciones de acceso, los posibles gastos y las reglas de retiro. Estos detalles pueden variar entre ofertas. Base su decisión en las condiciones mostradas en ese momento y solicite aclaraciones antes de confirmar una operación si algo importante no está claro.",
    },
    {
      title: "Interprete el historial de su cuenta",
      text: "Los saldos, las compras y las operaciones visibles en el espacio de miembro ayudan a seguir la actividad registrada en la cuenta. Revise las fechas, los estados y los detalles relacionados, recordando que el historial describe operaciones pasadas. No predice el valor futuro de un activo, el resultado de una oferta ni el plazo o desenlace de una solicitud de retiro. Si observa una diferencia, compruebe primero los datos de la operación concreta.",
    },
    {
      title: "Los referidos son independientes de la inversión",
      text: "El enlace personal permite presentar la plataforma y consultar los indicadores de red disponibles. La estructura de cuatro niveles describe cómo se organiza el programa, pero no genera automáticamente un derecho a comisión. Las posibles comisiones dependen de las reglas vigentes y de las operaciones elegibles. Explique el programa con precisión, sin prometer ganancias ni insinuar que una invitación obliga a registrarse o invertir.",
    },
    {
      title: "Gestione el riesgo según su situación",
      text: "Antes de decidir, piense si podría asumir una pérdida o un periodo en el que no disponga de los fondos. Evite comprometer dinero necesario para vivienda, alimentación, salud, pago de deudas u otros gastos esenciales. No se endeude para invertir ni decida bajo la presión de un mensaje, una invitación o una urgencia artificial. La prudencia empieza con una evaluación realista de su presupuesto y situación financiera.",
    },
    {
      title: "Información útil, sin prometer resultados",
      text: "BIT CAPITAL ofrece información sobre las ofertas y herramientas de seguimiento de la cuenta para ayudar a los miembros a entender su actividad. Los textos, indicadores y cantidades mostrados no garantizan resultados ni constituyen asesoramiento personalizado. Los activos pueden evolucionar desfavorablemente y el capital invertido puede perder valor. Lea las condiciones, decida por cuenta propia y solicite aclaraciones cuando un dato importante no esté claro.",
    },
  ],
  pt: [
    {
      title: "Compare os detalhes antes de escolher",
      text: "Uma oferta não se resume ao seu nome. Reserve tempo para ler as informações disponíveis e, sempre que possível, comparar o preço, o prazo, as condições de acesso, os custos eventuais e as regras de levantamento. Estes elementos podem variar entre ofertas. Baseie a sua decisão nas condições apresentadas nesse momento e peça esclarecimentos antes de confirmar uma operação se algum ponto importante não estiver claro.",
    },
    {
      title: "Leia o histórico da conta com contexto",
      text: "Os saldos, as compras e as operações visíveis na área de membro ajudam a acompanhar a atividade registada na conta. Consulte as datas, os estados e os detalhes associados, lembrando-se de que o histórico descreve operações passadas. Não prevê o valor futuro de um ativo, o resultado de uma oferta, nem o prazo ou o desfecho de um pedido de levantamento. Se encontrar uma diferença, confirme primeiro os dados da operação em causa.",
    },
    {
      title: "A indicação é distinta do investimento",
      text: "O link pessoal permite apresentar a plataforma e consultar os indicadores de rede disponíveis. A organização em quatro níveis descreve a estrutura do programa, mas não cria automaticamente direito a comissão. As eventuais comissões dependem das regras em vigor e das operações elegíveis. Explique o programa com rigor, sem prometer ganhos nem sugerir que um convite obriga alguém a inscrever-se ou a investir.",
    },
    {
      title: "Gerir o risco de acordo com a sua situação",
      text: "Antes de decidir, avalie se conseguiria suportar uma perda ou um período sem acesso aos fundos. Evite comprometer dinheiro necessário para habitação, alimentação, saúde, pagamento de dívidas ou outras despesas essenciais. Não contraia dívidas para investir nem decida sob pressão de uma mensagem, convite ou urgência artificial. A prudência começa com uma avaliação realista do seu orçamento e da sua situação financeira.",
    },
    {
      title: "Informação útil, sem promessa de resultados",
      text: "A BIT CAPITAL disponibiliza informações sobre as ofertas e ferramentas de acompanhamento da conta para ajudar os membros a compreender a sua atividade. Os textos, indicadores e montantes apresentados não garantem resultados nem constituem aconselhamento personalizado. Os ativos podem evoluir desfavoravelmente e o capital investido pode perder valor. Leia as condições, decida por si e peça esclarecimentos quando alguma informação importante não estiver clara.",
    },
  ],
  de: [
    {
      title: "Details vor einer Auswahl vergleichen",
      text: "Ein Angebot lässt sich nicht allein anhand seines Namens beurteilen. Lesen Sie die verfügbaren Angaben sorgfältig und vergleichen Sie, soweit möglich, Preis, Laufzeit, Zugangsvoraussetzungen, mögliche Gebühren und Auszahlungsbedingungen. Diese Punkte können sich je nach Angebot unterscheiden. Maßgeblich sind die zum Zeitpunkt Ihrer Entscheidung angezeigten Bedingungen. Fragen Sie nach, bevor Sie einen Vorgang bestätigen, wenn ein wichtiger Punkt noch unklar ist.",
    },
    {
      title: "Kontoverläufe im Zusammenhang lesen",
      text: "Guthaben, Käufe und Vorgänge im Mitgliederbereich helfen dabei, die auf dem Konto erfasste Aktivität nachzuvollziehen. Prüfen Sie Daten, Status und zugehörige Einzelheiten; ein Verlauf beschreibt jedoch vergangene Vorgänge. Er sagt weder den künftigen Wert eines Vermögenswerts noch das Ergebnis eines Angebots oder Zeitpunkt und Ausgang eines Auszahlungsantrags voraus. Bei Abweichungen prüfen Sie zuerst die Angaben zum betreffenden Vorgang.",
    },
    {
      title: "Empfehlungen bleiben von Anlagen getrennt",
      text: "Mit einem persönlichen Link können Mitglieder die Plattform vorstellen und verfügbare Netzwerkkennzahlen einsehen. Die vier Ebenen beschreiben den Aufbau des Empfehlungsprogramms, begründen aber nicht automatisch einen Provisionsanspruch. Mögliche Provisionen richten sich nach den geltenden Regeln und berechtigten Vorgängen. Erklären Sie das Programm sachlich, ohne Gewinne zu versprechen oder den Eindruck zu erwecken, eine Einladung verpflichte jemanden zur Registrierung oder Anlage.",
    },
    {
      title: "Risiken passend zur eigenen Lage abwägen",
      text: "Überlegen Sie vor einer Entscheidung, ob Sie einen Verlust oder eine Zeit ohne Zugriff auf die Mittel tragen könnten. Verwenden Sie kein Geld, das Sie für Wohnen, Lebensmittel, Gesundheit, Schuldentilgung oder andere notwendige Ausgaben benötigen. Nehmen Sie keine Schulden für eine Anlage auf und entscheiden Sie nicht unter dem Druck einer Nachricht, Einladung oder künstlichen Dringlichkeit. Eine sorgfältige Entscheidung beginnt mit einem realistischen Blick auf Budget und finanzielle Lage.",
    },
    {
      title: "Informationen, aber keine Ergebnisgarantie",
      text: "BIT CAPITAL stellt Angebotsinformationen und Werkzeuge zur Kontoverfolgung bereit, damit Mitglieder ihre Aktivitäten nachvollziehen können. Angezeigte Texte, Kennzahlen und Beträge garantieren keine Wertentwicklung und sind keine persönliche Anlageberatung. Vermögenswerte können sich ungünstig entwickeln, und eingesetztes Kapital kann an Wert verlieren. Lesen Sie die Bedingungen, entscheiden Sie selbst und holen Sie Erläuterungen ein, wenn wichtige Angaben unklar bleiben.",
    },
  ],
  sw: [
    {
      title: "Linganisha maelezo kabla ya kuchagua",
      text: "Ofa haiwezi kueleweka kwa jina lake pekee. Tenga muda wa kusoma taarifa zilizopo na, inapowezekana, kulinganisha bei, muda, masharti ya kujiunga, ada zinazoweza kuwepo na taratibu za kutoa fedha. Maelezo haya yanaweza kutofautiana kati ya ofa. Tegemea masharti yanayoonyeshwa wakati wa uamuzi wako na uombe ufafanuzi kabla ya kuthibitisha hatua ikiwa jambo muhimu bado haliko wazi.",
    },
    {
      title: "Soma historia ya akaunti kwa muktadha",
      text: "Salio, ununuzi na miamala inayoonekana kwenye sehemu ya mwanachama husaidia kufuatilia shughuli zilizorekodiwa kwenye akaunti. Angalia tarehe, hali na maelezo yanayohusiana, huku ukikumbuka kuwa historia inaeleza yaliyopita tu. Haitabiri thamani ya baadaye ya mali, matokeo ya ofa, wala muda au matokeo ya ombi la kutoa fedha. Ukiona tofauti, kagua kwanza maelezo ya muamala husika.",
    },
    {
      title: "Rufaa ni tofauti na uwekezaji",
      text: "Kiungo binafsi kinaweza kutumika kuitambulisha jukwaa na kuona viashiria vya mtandao vinavyopatikana. Mpangilio wa ngazi nne unaeleza muundo wa mpango wa rufaa, lakini hauleti moja kwa moja haki ya kamisheni. Kamisheni zozote hutegemea kanuni zinazotumika na shughuli zinazostahili. Eleza mpango kwa usahihi, bila kuahidi mapato au kuashiria kuwa mwaliko unamlazimisha mtu kujisajili au kuwekeza.",
    },
    {
      title: "Pima hatari kulingana na hali yako",
      text: "Kabla ya kuamua, fikiria kama unaweza kuvumilia hasara au kipindi ambacho fedha hazipatikani. Epuka kutumia fedha zinazohitajika kwa makazi, chakula, afya, kulipa madeni au matumizi mengine muhimu. Usikope ili kuwekeza wala kuamua kwa shinikizo la ujumbe, mwaliko au haraka iliyotengenezwa. Tahadhari huanza kwa kutathmini bajeti na hali yako ya kifedha kwa uhalisia.",
    },
    {
      title: "Taarifa muhimu, bila ahadi ya matokeo",
      text: "BIT CAPITAL hutoa taarifa za ofa na zana za kufuatilia akaunti ili kuwasaidia wanachama kuelewa shughuli zao. Maandishi, viashiria na kiasi kinachoonyeshwa havihakikishi matokeo wala si ushauri binafsi. Thamani ya mali inaweza kushuka na mtaji uliowekezwa unaweza kupoteza thamani. Soma masharti, fanya uamuzi wako mwenyewe na uombe ufafanuzi ikiwa taarifa muhimu haiko wazi.",
    },
  ],
};

function defaultBlocks(language: AxiomPresentationLanguage): AxiomPresentationBlock[] {
  const copy = AXIOM_PRESENTATION[language];
  const sections = [...copy.sections, ...EXTENDED_PRESENTATION_SECTIONS[language]];
  const accents: AxiomPresentationAccent[] = ["blue", "cyan"];
  const blocks: AxiomPresentationBlock[] = [
    { id: `intro-${language}`, type: "lead", text: copy.lead },
  ];
  sections.forEach((section, index) => {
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
