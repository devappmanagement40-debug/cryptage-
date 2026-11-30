import type { Lang } from "@/lib/i18n";

export type BitCapitalFaqItem = {
  id: string;
  question: string;
  concern: string;
  answer: string;
};

export const faqCopy: Record<Lang, {
  eyebrow: string;
  title: string;
  intro: string;
  heardLabel: string;
  concernLabel: string;
  answerLabel: string;
  shareLabel: string;
  sharedLabel: string;
  copiedLabel: string;
  shareErrorLabel: string;
}> = {
  fr: {
    eyebrow: "Questions réelles",
    title: "Des réponses sans pression.",
    intro: "Un doute sans réponse ne disparaît pas. Il se propage. Voici les questions que nous entendons le plus, répondues calmement.",
    heardLabel: "Ce que vous entendez",
    concernLabel: "Ce qui vous préoccupe",
    answerLabel: "Comment ça marche",
    shareLabel: "Partager cette réponse",
    sharedLabel: "Partagé",
    copiedLabel: "Réponse copiée",
    shareErrorLabel: "Le partage n’a pas abouti. Réessayez.",
  },
  en: {
    eyebrow: "Real questions",
    title: "Clear answers, no pressure.",
    intro: "A concern without an answer does not disappear. It spreads. Here are the questions we hear most, answered calmly.",
    heardLabel: "What you hear",
    concernLabel: "What concerns you",
    answerLabel: "How it works",
    shareLabel: "Share this answer",
    sharedLabel: "Shared",
    copiedLabel: "Answer copied",
    shareErrorLabel: "Sharing did not work. Please try again.",
  },
  ar: {
    eyebrow: "أسئلة حقيقية",
    title: "إجابات واضحة بلا ضغط.",
    intro: "الشك الذي لا يجد إجابة لا يختفي، بل ينتشر. إليك أكثر الأسئلة التي نسمعها، مع إجابات هادئة.",
    heardLabel: "ما تسمعه",
    concernLabel: "ما يقلقك",
    answerLabel: "كيف تعمل المنصة",
    shareLabel: "شارك هذه الإجابة",
    sharedLabel: "تمت المشاركة",
    copiedLabel: "تم نسخ الإجابة",
    shareErrorLabel: "تعذرت المشاركة. حاول مرة أخرى.",
  },
  zh: {
    eyebrow: "真实疑问",
    title: "坦诚回答，不施加压力。",
    intro: "疑问没有得到回答，并不会消失，反而会不断传播。以下是我们最常听到的问题，以及平和、清晰的答复。",
    heardLabel: "你听到的问题",
    concernLabel: "你真正担心的事",
    answerLabel: "平台如何运作",
    shareLabel: "分享此答复",
    sharedLabel: "已分享",
    copiedLabel: "已复制答复",
    shareErrorLabel: "分享失败，请重试。",
  },
};

export const faqItems: Record<Lang, BitCapitalFaqItem[]> = {
  fr: [
    {
      id: "autre-mlm",
      question: "« C’est juste un autre MLM. »",
      concern: "Recommencer la même chose sous un nouveau nom.",
      answer: "Bit Capital réunit une application d’investissement en ligne, le suivi du compte et le parrainage. Le parrainage est une fonctionnalité, pas une promesse de revenu; chaque offre comporte ses propres conditions et risques.",
    },
    {
      id: "trop-tard",
      question: "« Je suis déjà trop en retard. »",
      concern: "Passer à côté d’une opportunité en prenant le temps de réfléchir.",
      answer: "Une décision financière ne devrait pas dépendre de la précipitation. Consultez les conditions et les risques d’une offre; si vous ne les comprenez pas, prenez le temps de demander des précisions.",
    },
    {
      id: "proches",
      question: "« Je ne veux pas déranger mes proches. »",
      concern: "Mettre une relation personnelle mal à l’aise en parlant d’investissement.",
      answer: "Le lien de parrainage sert à partager l’accès, pas à faire pression. Parlez-en uniquement avec des personnes intéressées, restez factuel et respectez leur décision.",
    },
    {
      id: "technologie",
      question: "« Je ne comprends pas la technologie. »",
      concern: "Faire une erreur parce qu’une étape ou une opération n’est pas claire.",
      answer: "Prenez le temps de lire les informations affichées avant d’agir. Si une étape reste incomprise, demandez de l’aide au service client avant de valider une opération.",
    },
    {
      id: "echec-entreprise",
      question: "« Et si l’entreprise échoue ? »",
      concern: "Perdre le capital engagé si l’entreprise ou une offre rencontre des difficultés.",
      answer: "Tout investissement comporte un risque et aucun rendement n’est garanti. Lisez les conditions, les frais et les modalités de retrait de chaque offre, et n’engagez pas une somme dont vous pourriez avoir besoin.",
    },
    {
      id: "pas-acheter",
      question: "« Je ne veux rien acheter pour l’instant. »",
      concern: "Devoir s’engager avant d’avoir compris les offres et leurs conditions.",
      answer: "Vous pouvez prendre le temps de vous informer. Ne réalisez aucun dépôt ou achat avant d’avoir compris le montant demandé, les conditions applicables et les risques.",
    },
    {
      id: "perdre-face",
      question: "« Je ne veux pas encore perdre la face. »",
      concern: "Avoir l’impression de devoir justifier publiquement une décision financière.",
      answer: "Votre décision vous appartient. Vous pouvez vous informer sans annoncer vos projets ni vous engager sous le regard des autres; avancez seulement quand vous êtes à l’aise.",
    },
    {
      id: "pas-vendeur",
      question: "« Je ne suis pas un bon vendeur. »",
      concern: "Ne pas savoir convaincre ou trouver les bons mots pour inviter quelqu’un.",
      answer: "Le parrainage commence par un partage d’informations claires. Vous n’avez pas à promettre de gains: chaque personne décide librement, et aucun revenu de parrainage n’est garanti.",
    },
    {
      id: "petit-reseau",
      question: "« Je n’ai pas un grand réseau. »",
      concern: "Penser qu’il faut beaucoup de contacts pour avoir sa place.",
      answer: "La taille d’un réseau ne garantit aucun résultat. Si vous partagez votre lien, faites-le avec des personnes réellement intéressées et sans promesse de revenu.",
    },
    {
      id: "fomo",
      question: "« Le FOMO me fait peur. »",
      concern: "Prendre une décision par peur de manquer une occasion.",
      answer: "Ne laissez pas l’urgence décider à votre place. Vérifiez les conditions et les risques, puis choisissez en fonction de votre situation; renoncer à une offre est aussi une décision valable.",
    },
    {
      id: "avantage",
      question: "« Qu’est-ce que j’y gagne ? »",
      concern: "Savoir concrètement ce que la plateforme met à votre disposition.",
      answer: "Bit Capital permet de consulter les offres disponibles, de suivre l’activité de votre compte et de partager un lien de parrainage. Les résultats éventuels dépendent des conditions de chaque offre et ne sont jamais garantis.",
    },
  ],
  en: [
    {
      id: "autre-mlm",
      question: "“It’s just another MLM.”",
      concern: "Starting over with the same thing under a new name.",
      answer: "Bit Capital brings together an online investment app, account tracking, and referrals. Referrals are a feature, not a promise of income; each offer has its own terms and risks.",
    },
    {
      id: "trop-tard",
      question: "“I’m already too late.”",
      concern: "Missing an opportunity by taking time to think it through.",
      answer: "A financial decision should not depend on rushing. Review an offer’s terms and risks; if anything is unclear, take time to ask for more information.",
    },
    {
      id: "proches",
      question: "“I don’t want to bother people close to me.”",
      concern: "Making a personal relationship uncomfortable by discussing investing.",
      answer: "A referral link is for sharing access, not applying pressure. Speak only with people who are interested, stay factual, and respect their decision.",
    },
    {
      id: "technologie",
      question: "“I don’t understand the technology.”",
      concern: "Making a mistake because a step or transaction is unclear.",
      answer: "Take time to read the information before acting. If a step is still unclear, ask customer support before confirming a transaction.",
    },
    {
      id: "echec-entreprise",
      question: "“What if the company fails?”",
      concern: "Losing invested capital if the company or an offer runs into difficulty.",
      answer: "Every investment carries risk, and no return is guaranteed. Read each offer’s terms, fees, and withdrawal rules, and do not commit money you may need.",
    },
    {
      id: "pas-acheter",
      question: "“I don’t want to buy anything yet.”",
      concern: "Being expected to commit before understanding the offers and their terms.",
      answer: "You can take time to learn first. Do not deposit or purchase until you understand the amount required, the applicable terms, and the risks.",
    },
    {
      id: "perdre-face",
      question: "“I don’t want to lose face.”",
      concern: "Feeling that you must publicly justify a financial decision.",
      answer: "The decision is yours. You can learn about the platform without announcing your plans or committing in front of others; proceed only when you feel comfortable.",
    },
    {
      id: "pas-vendeur",
      question: "“I’m not a good salesperson.”",
      concern: "Not knowing how to persuade someone or what to say when inviting them.",
      answer: "Referrals start with sharing clear information. You do not need to promise gains: everyone decides freely, and referral income is not guaranteed.",
    },
    {
      id: "petit-reseau",
      question: "“I don’t have a large network.”",
      concern: "Thinking you need many contacts to take part.",
      answer: "The size of a network does not guarantee any outcome. If you share your link, do so with people who are genuinely interested and never promise income.",
    },
    {
      id: "fomo",
      question: "“FOMO makes me nervous.”",
      concern: "Making a decision out of fear of missing an opportunity.",
      answer: "Do not let urgency decide for you. Check the terms and risks, then choose based on your situation; passing on an offer is also a valid decision.",
    },
    {
      id: "avantage",
      question: "“What do I get out of it?”",
      concern: "Knowing exactly what the platform makes available to you.",
      answer: "Bit Capital lets you view available offers, follow your account activity, and share a referral link. Any outcomes depend on each offer’s terms and are never guaranteed.",
    },
  ],
  ar: [
    {
      id: "autre-mlm",
      question: "« إنها مجرد شبكة تسويق متعددة المستويات أخرى. »",
      concern: "البدء من جديد في الشيء نفسه تحت اسم جديد.",
      answer: "يجمع Bit Capital بين تطبيق للاستثمار عبر الإنترنت ومتابعة الحساب والإحالات. الإحالات ميزة في المنصة وليست وعدًا بالدخل؛ ولكل عرض شروطه ومخاطره الخاصة.",
    },
    {
      id: "trop-tard",
      question: "« لقد تأخرت كثيرًا بالفعل. »",
      concern: "تفويت فرصة لأنك أخذت وقتًا للتفكير.",
      answer: "لا ينبغي أن يعتمد القرار المالي على التسرع. راجع شروط العرض ومخاطره، وإذا كان أي شيء غير واضح فاطلب مزيدًا من المعلومات.",
    },
    {
      id: "proches",
      question: "« لا أريد إزعاج المقربين مني. »",
      concern: "جعل العلاقة الشخصية غير مريحة بسبب الحديث عن الاستثمار.",
      answer: "رابط الإحالة مخصص لمشاركة الوصول، لا لممارسة الضغط. تحدث فقط مع المهتمين، وكن واضحًا واحترم قرارهم.",
    },
    {
      id: "technologie",
      question: "« لا أفهم التكنولوجيا. »",
      concern: "ارتكاب خطأ لأن إحدى الخطوات أو العمليات غير واضحة.",
      answer: "اقرأ المعلومات المعروضة قبل اتخاذ أي خطوة. وإذا بقيت العملية غير واضحة، فاسأل خدمة العملاء قبل تأكيدها.",
    },
    {
      id: "echec-entreprise",
      question: "« ماذا لو أخفقت الشركة؟ »",
      concern: "خسارة رأس المال المستثمر إذا واجهت الشركة أو أحد العروض صعوبات.",
      answer: "كل استثمار ينطوي على مخاطر، ولا يوجد عائد مضمون. اقرأ شروط كل عرض ورسومه وقواعد السحب، ولا تستثمر أموالًا قد تحتاج إليها.",
    },
    {
      id: "pas-acheter",
      question: "« لا أريد شراء أي شيء الآن. »",
      concern: "الشعور بضرورة الالتزام قبل فهم العروض وشروطها.",
      answer: "يمكنك أخذ وقتك للتعرف على المعلومات أولًا. لا تودع أو تشترِ قبل فهم المبلغ المطلوب والشروط والمخاطر.",
    },
    {
      id: "perdre-face",
      question: "« لا أريد أن أحرج نفسي. »",
      concern: "الشعور بضرورة تبرير قرار مالي أمام الآخرين.",
      answer: "القرار يعود إليك. يمكنك التعرف على المنصة دون إعلان خططك أو الالتزام أمام الآخرين؛ تقدم فقط عندما تشعر بالاطمئنان.",
    },
    {
      id: "pas-vendeur",
      question: "« لست بارعًا في البيع. »",
      concern: "عدم معرفة كيفية إقناع شخص أو ما الذي ينبغي قوله عند دعوته.",
      answer: "تبدأ الإحالات بمشاركة معلومات واضحة. لا حاجة إلى الوعد بالأرباح؛ فلكل شخص حرية القرار، ودخل الإحالات غير مضمون.",
    },
    {
      id: "petit-reseau",
      question: "« ليس لدي شبكة علاقات كبيرة. »",
      concern: "الاعتقاد بأن المشاركة تتطلب عددًا كبيرًا من المعارف.",
      answer: "حجم الشبكة لا يضمن أي نتيجة. إذا شاركت رابطك، فافعل ذلك مع المهتمين فعلًا ومن دون وعد بدخل.",
    },
    {
      id: "fomo",
      question: "« الخوف من فوات الفرصة يقلقني. »",
      concern: "اتخاذ قرار خوفًا من ضياع فرصة.",
      answer: "لا تدع الاستعجال يقرر بدلًا منك. تحقق من الشروط والمخاطر ثم اختر ما يناسب وضعك؛ ورفض العرض خيار مقبول أيضًا.",
    },
    {
      id: "avantage",
      question: "« ماذا سأستفيد؟ »",
      concern: "معرفة ما توفره المنصة لك بشكل عملي.",
      answer: "يتيح لك Bit Capital الاطلاع على العروض المتاحة ومتابعة نشاط حسابك ومشاركة رابط إحالة. وتعتمد أي نتائج على شروط كل عرض ولا تكون مضمونة.",
    },
  ],
  zh: [
    {
      id: "autre-mlm",
      question: "“这不过是另一个多层次营销项目。”",
      concern: "担心只是换了个名字，重复同样的经历。",
      answer: "Bit Capital 将在线投资应用、账户跟踪和推荐功能结合起来。推荐只是平台的一项功能，并不代表收入承诺；每项投资都有各自的条款和风险。",
    },
    {
      id: "trop-tard",
      question: "“我已经来不及了。”",
      concern: "担心花时间考虑会错过机会。",
      answer: "财务决定不应建立在匆忙之上。请先查看项目条款和风险；如有不清楚之处，先询问并获取更多信息。",
    },
    {
      id: "proches",
      question: "“我不想打扰身边的人。”",
      concern: "担心谈投资会让亲友关系变得尴尬。",
      answer: "推荐链接用于分享平台入口，而不是施加压力。只与有兴趣的人交流，客观说明信息，并尊重对方的决定。",
    },
    {
      id: "technologie",
      question: "“我不懂这些技术。”",
      concern: "担心因操作步骤或交易不清楚而出错。",
      answer: "操作前先阅读页面上的说明。如果仍有不明白的地方，请先联系客户服务，再确认操作。",
    },
    {
      id: "echec-entreprise",
      question: "“如果公司经营失败怎么办？”",
      concern: "担心公司或项目遇到困难时投资本金会受损。",
      answer: "任何投资都有风险，收益也不作保证。请阅读每项投资的条款、费用和提现规则，不要投入自己可能需要用到的钱。",
    },
    {
      id: "pas-acheter",
      question: "“我暂时不想买任何东西。”",
      concern: "担心还没了解项目和条款就被要求作出承诺。",
      answer: "你可以先花时间了解信息。在弄清所需金额、适用条款和风险之前，不要进行存款或购买。",
    },
    {
      id: "perdre-face",
      question: "“我不想丢面子。”",
      concern: "担心必须向别人公开解释自己的财务决定。",
      answer: "决定权在你手中。你可以先了解平台，不必公开计划，也不必在他人面前承诺；只有在自己觉得合适时再继续。",
    },
    {
      id: "pas-vendeur",
      question: "“我不擅长销售。”",
      concern: "担心不知道如何说服别人或邀请别人加入。",
      answer: "推荐从分享清晰的信息开始。无需承诺收益；每个人都可以自行决定，推荐收入也不作保证。",
    },
    {
      id: "petit-reseau",
      question: "“我的人脉不够广。”",
      concern: "认为参与需要认识很多人。",
      answer: "人脉规模不能保证任何结果。如果分享推荐链接，请只与真正感兴趣的人分享，也不要承诺收入。",
    },
    {
      id: "fomo",
      question: "“害怕错过机会让我不安。”",
      concern: "担心因害怕错过而仓促作出决定。",
      answer: "不要让紧迫感替你作决定。先核实条款和风险，再结合自身情况选择；放弃某个项目也是合理的决定。",
    },
    {
      id: "avantage",
      question: "“我能从中得到什么？”",
      concern: "想具体了解平台能提供哪些服务。",
      answer: "Bit Capital 可供你查看可用项目、跟踪账户动态并分享推荐链接。任何结果都取决于各项目的条款，且不作保证。",
    },
  ],
};
