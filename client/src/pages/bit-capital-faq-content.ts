import type { Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";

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
}> = withAdditionalLocales({
  fr: {
    eyebrow: "Vos questions sur l’investissement",
    title: "Des réponses claires pour décider en confiance.",
    intro: "Investir demande de comprendre avant d’agir. Retrouvez ici des réponses directes sur les offres Bit Capital, le fonctionnement du parrainage et les risques liés aux placements.",
    heardLabel: "La question",
    concernLabel: "Votre préoccupation",
    answerLabel: "À savoir",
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
});

export const faqItems: Record<Lang, BitCapitalFaqItem[]> = withAdditionalLocales({
  fr: [
    {
      id: "autre-mlm",
      question: "« C’est juste un autre investissement en ligne. »",
      concern: "Comprendre ce qui distingue Bit Capital et connaître les offres proposées.",
      answer: "Bit Capital est une plateforme d’investissement en ligne proposant des offres liées aux actions, aux crypto-actifs et à d’autres actifs. L’investissement est au cœur de la plateforme; le parrainage sur quatre niveaux est complémentaire et distinct des placements. La valeur des actifs peut varier et aucun rendement n’est garanti.",
    },
    {
      id: "trop-tard",
      question: "« Je suis déjà trop en retard. »",
      concern: "Craindre de manquer une occasion en prenant le temps de réfléchir.",
      answer: "En matière d’investissement, prendre le temps est une force. Comparez les conditions, les frais et les risques de chaque offre; avancez seulement lorsque vous comprenez ce à quoi vous vous engagez.",
    },
    {
      id: "proches",
      question: "« Je ne veux pas déranger mes proches. »",
      concern: "Préserver vos relations tout en parlant d’une plateforme qui vous intéresse.",
      answer: "Le parrainage se partage sans pression. Présentez la plateforme aux personnes réellement intéressées et laissez-leur le temps d’examiner les offres. Aucune relation ne devrait être mise en difficulté pour une inscription.",
    },
    {
      id: "technologie",
      question: "« Je ne comprends pas la technologie. »",
      concern: "Ne pas savoir par où commencer ou comment utiliser la plateforme.",
      answer: "Vous n’avez pas besoin de tout maîtriser pour commencer à vous informer. Avancez étape par étape, lisez les indications affichées et contactez le service client si une opération ou une condition reste floue.",
    },
    {
      id: "echec-entreprise",
      question: "« Et si l’entreprise échoue ? »",
      concern: "Comprendre les risques pour protéger votre situation financière.",
      answer: "Tout investissement comporte un risque : la valeur d’un actif peut baisser et le capital engagé peut être perdu. Lisez les conditions, les frais et les modalités de retrait de chaque offre; n’investissez que des sommes dont vous pouvez supporter l’indisponibilité ou la perte.",
    },
    {
      id: "pas-acheter",
      question: "« Je ne veux rien acheter pour l’instant. »",
      concern: "Avoir l’impression de devoir s’engager avant d’être prêt.",
      answer: "S’informer ne vous oblige pas à investir. Examinez les offres, leur montant, leurs conditions et leurs risques; ne réalisez un dépôt ou un achat que lorsque ces éléments sont clairs pour vous.",
    },
    {
      id: "perdre-face",
      question: "« Je ne veux pas encore perdre la face. »",
      concern: "Avoir à justifier publiquement une décision financière.",
      answer: "Votre décision vous appartient. Informez-vous à votre rythme, sans annoncer vos projets ni vous engager sous le regard des autres. Avancez uniquement lorsque vous êtes à l’aise avec votre choix.",
    },
    {
      id: "pas-vendeur",
      question: "« Je ne suis pas un bon vendeur. »",
      concern: "Penser qu’il faut savoir vendre pour utiliser Bit Capital.",
      answer: "Vous n’avez pas à jouer au vendeur. Le programme de parrainage sur quatre niveaux complète les offres d’investissement; il ne garantit aucun revenu. Présentez la plateforme avec transparence, sans promettre de gains.",
    },
    {
      id: "petit-reseau",
      question: "« Je n’ai pas un grand réseau. »",
      concern: "Craindre de ne pas avoir assez de contacts pour commencer.",
      answer: "L’investissement ne se résume pas au parrainage. Le programme comporte quatre niveaux, mais la taille du réseau ne garantit aucun revenu. Prenez d’abord le temps de comprendre les offres et leurs risques.",
    },
    {
      id: "fomo",
      question: "« Le FOMO me fait peur. »",
      concern: "Investir trop vite par peur de manquer une occasion.",
      answer: "Une décision financière mérite mieux que la précipitation. Examinez les conditions et les risques, puis choisissez selon votre situation; renoncer à une offre qui ne vous convient pas est aussi une décision valable.",
    },
    {
      id: "avantage",
      question: "« Qu’est-ce que j’y gagne ? »",
      concern: "Savoir concrètement ce que Bit Capital met à votre disposition.",
      answer: "Bit Capital réunit des offres liées aux actions, aux crypto-actifs et à d’autres actifs, le suivi de votre compte et un programme de parrainage sur quatre niveaux. Vous pouvez examiner les offres et leurs conditions avant de décider. La valeur des placements peut varier et aucun résultat n’est garanti.",
    },
  ],
  en: [
    {
      id: "autre-mlm",
      question: "“It’s just another online investment.”",
      concern: "Starting over with the same thing under a new name.",
      answer: "Bit Capital puts online investing at the center; its activity is not centered on recruitment. Its offers cover stocks, crypto assets, and other assets. The four-level referral program is complementary and separate from the investments. Asset values can change, and returns are not guaranteed.",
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
      answer: "A referral link lets you share the platform, but you do not need to approach everyone you know. The four levels describe the program; invite only people who are interested and respect their decision.",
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
      answer: "You do not have to act like a salesperson. The four levels describe the referral program, not a promise of income. Explain investments and risks clearly, without promising gains.",
    },
    {
      id: "petit-reseau",
      question: "“I don’t have a large network.”",
      concern: "Thinking you need many contacts to take part.",
      answer: "The program has four levels, but network size does not guarantee income. Understand the offers and share information transparently, without promising gains.",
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
      answer: "Bit Capital provides access to stock, crypto-asset, and other investment offers, account tracking, and a four-level referral program. Investment values can change, and no outcome is guaranteed.",
    },
  ],
  ar: [
    {
      id: "autre-mlm",
      question: "« إنه مجرد استثمار آخر عبر الإنترنت. »",
      concern: "البدء من جديد في الشيء نفسه تحت اسم جديد.",
      answer: "يركز Bit Capital على الاستثمار عبر الإنترنت، ولا يقوم نشاطه الأساسي على التجنيد. تغطي عروضه الأسهم والأصول المشفرة وغيرها من الأصول. برنامج الإحالة على أربعة مستويات آلية إضافية ومستقلة عن الاستثمارات. قد تتغير قيمة الأصول ولا يوجد عائد مضمون.",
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
      answer: "يتيح رابط الإحالة مشاركة المنصة، لكن ليس عليك دعوة كل من تعرفهم. تصف المستويات الأربعة بنية البرنامج؛ ادعُ المهتمين فقط واحترم قرارهم.",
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
      answer: "لا تحتاج إلى التصرف كبائع. تصف المستويات الأربعة برنامج الإحالة ولا تمثل وعدًا بالدخل. اشرح الاستثمارات ومخاطرها بوضوح ومن دون وعود بالأرباح.",
    },
    {
      id: "petit-reseau",
      question: "« ليس لدي شبكة علاقات كبيرة. »",
      concern: "الاعتقاد بأن المشاركة تتطلب عددًا كبيرًا من المعارف.",
      answer: "يتضمن البرنامج أربعة مستويات، لكن حجم الشبكة لا يضمن دخلًا. افهم العروض وشارك المعلومات بشفافية ومن دون وعود بالأرباح.",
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
      answer: "يتيح Bit Capital الوصول إلى عروض استثمارية في الأسهم والأصول المشفرة وغيرها، ومتابعة الحساب، وبرنامج إحالة على أربعة مستويات. قد تتغير قيمة الاستثمارات ولا توجد نتائج مضمونة.",
    },
  ],
  zh: [
    {
      id: "autre-mlm",
      question: "“这不过是另一个在线投资项目。”",
      concern: "担心只是换了个名字，重复同样的经历。",
      answer: "Bit Capital 以在线投资为核心，而不是以招募人员为核心。平台提供股票、加密资产及其他资产类别的投资项目。四级推荐计划是独立的辅助机制，与投资本身分开。资产价值可能波动，收益不作保证。",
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
      answer: "推荐链接用于分享平台，但你不必联系所有认识的人。四个层级说明推荐计划的结构；只邀请有兴趣的人，并尊重对方的决定。",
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
      answer: "你不必把自己变成销售人员。四个层级说明推荐计划的结构，并不代表收入承诺。请清楚说明投资和风险，不要承诺收益。",
    },
    {
      id: "petit-reseau",
      question: "“我的人脉不够广。”",
      concern: "认为参与需要认识很多人。",
      answer: "推荐计划设有四个层级，但人脉规模不能保证收入。请先了解投资项目，再透明地分享信息，不要承诺收益。",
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
      answer: "Bit Capital 提供股票、加密资产及其他投资项目、账户跟踪和四级推荐计划。投资价值可能变化，任何结果都不作保证。",
    },
  ],
});
