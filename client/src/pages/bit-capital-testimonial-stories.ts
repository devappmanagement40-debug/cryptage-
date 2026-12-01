import { withAdditionalLocales } from "@/lib/additional-locales";

type LocaleText = { fr: string; en: string; ar: string; zh: string };
type Region = "africa" | "asia" | "europe" | "america" | "other";
type Story = {
  name: string;
  region: Region;
  countryCode: string;
  country: LocaleText;
  quote: LocaleText;
};

const baseStoryRegions: Record<Region, LocaleText> = {
  africa: { fr: "AFRIQUE", en: "AFRICA", ar: "أفريقيا", zh: "非洲" },
  asia: { fr: "ASIE", en: "ASIA", ar: "آسيا", zh: "亚洲" },
  europe: { fr: "EUROPE", en: "EUROPE", ar: "أوروبا", zh: "欧洲" },
  america: { fr: "AMÉRIQUE", en: "AMERICAS", ar: "الأمريكتان", zh: "美洲" },
  other: { fr: "AUTRES HORIZONS", en: "OTHER REGIONS", ar: "مناطق أخرى", zh: "其他地区" },
};

const baseTestimonialStories: Story[] = [
  {
    name: "Koffi Jean-Marc", region: "africa", countryCode: "CI",
    country: { fr: "Côte d’Ivoire", en: "Côte d’Ivoire", ar: "ساحل العاج", zh: "科特迪瓦" },
    quote: {
      fr: "« Grâce à mes investissements, j'ai pu concrétiser mon rêve de construire ma propre maison. Je suis fier du chemin parcouru. »",
      en: "“Thanks to my investments, I was able to make my dream of building my own home a reality. I am proud of how far I have come.”",
      ar: "« بفضل استثماراتي، تمكنت من تحقيق حلمي ببناء منزلي الخاص. وأنا فخور بما حققته حتى الآن. »",
      zh: "“多亏了我的投资，我实现了建造自己房子的梦想。我为一路走来的成果感到自豪。”",
    },
  },
  {
    name: "Aminata Diallo", region: "africa", countryCode: "SN",
    country: { fr: "Sénégal", en: "Senegal", ar: "السنغال", zh: "塞内加尔" },
    quote: {
      fr: "« Mon objectif était de faire fructifier mon épargne. Aujourd'hui, je suis heureuse d'avoir pu développer mon capital et financer plusieurs projets personnels. »",
      en: "“My goal was to grow my savings. Today, I am happy to have been able to build my capital and finance several personal projects.”",
      ar: "« كان هدفي تنمية مدخراتي. واليوم يسعدني أنني تمكنت من زيادة رأسمالي وتمويل عدة مشاريع شخصية. »",
      zh: "“我的目标是让储蓄增值。如今，我很高兴自己能够积累资本，并为多个个人项目提供资金。”",
    },
  },
  {
    name: "Samuel Okafor", region: "africa", countryCode: "NG",
    country: { fr: "Nigeria", en: "Nigeria", ar: "نيجيريا", zh: "尼日利亚" },
    quote: {
      fr: "« J'ai toujours voulu faire travailler mon argent plutôt que de le laisser dormir. L'investissement est devenu une partie importante de ma stratégie financière. »",
      en: "“I have always wanted my money to work for me rather than sit idle. Investing has become an important part of my financial strategy.”",
      ar: "« لطالما أردت أن أُشغّل أموالي بدلاً من تركها بلا فائدة. وأصبح الاستثمار جزءًا مهمًا من استراتيجيتي المالية. »",
      zh: "“我一直希望让资金发挥作用，而不是闲置。投资已经成为我财务策略的重要组成部分。”",
    },
  },
  {
    name: "Nadia Nsimba", region: "africa", countryCode: "CD",
    country: { fr: "RD Congo", en: "DR Congo", ar: "جمهورية الكونغو الديمقراطية", zh: "刚果（金）" },
    quote: {
      fr: "« Mon ambition était de devenir financièrement indépendante. Chaque étape de mon parcours m'a rapprochée de cet objectif. »",
      en: "“My ambition was to become financially independent. Every step of my journey has brought me closer to that goal.”",
      ar: "« كان طموحي أن أصبح مستقلة ماليًا. وقد قرّبتني كل خطوة في مسيرتي من هذا الهدف. »",
      zh: "“我的目标是实现财务独立。一路走来的每一步都让我离这个目标更近。”",
    },
  },
  {
    name: "Kwame Mensah", region: "africa", countryCode: "GH",
    country: { fr: "Ghana", en: "Ghana", ar: "غانا", zh: "加纳" },
    quote: {
      fr: "« J'ai appris à mieux gérer mon capital et à réfléchir à long terme. Aujourd'hui, je construis progressivement mon patrimoine. »",
      en: "“I have learned to manage my capital better and think long term. Today, I am gradually building my wealth.”",
      ar: "« تعلمت إدارة رأسمالي بشكل أفضل والتفكير على المدى الطويل. واليوم أبني ثروتي تدريجيًا. »",
      zh: "“我学会了更好地管理资本并着眼长远。如今，我正在逐步积累财富。”",
    },
  },
  {
    name: "Moussa Traoré", region: "africa", countryCode: "ML",
    country: { fr: "Mali", en: "Mali", ar: "مالي", zh: "马里" },
    quote: {
      fr: "« Mon rêve était de financer mon entreprise. J'ai travaillé sur ma stratégie financière et je suis fier des progrès réalisés. »",
      en: "“My dream was to fund my business. I worked on my financial strategy, and I am proud of the progress I have made.”",
      ar: "« كان حلمي تمويل مشروعي. عملت على استراتيجيتي المالية وأنا فخور بالتقدم الذي أحرزته. »",
      zh: "“我的梦想是为自己的企业筹集资金。我努力完善财务策略，也为取得的进展感到自豪。”",
    },
  },
  {
    name: "Fatima Zongo", region: "africa", countryCode: "BF",
    country: { fr: "Burkina Faso", en: "Burkina Faso", ar: "بوركينا فاسو", zh: "布基纳法索" },
    quote: {
      fr: "« Investir m'a permis de développer une nouvelle vision de mon avenir financier. Je pense désormais davantage à la création de patrimoine. »",
      en: "“Investing has given me a new perspective on my financial future. I now think more about building long-term wealth.”",
      ar: "« أتاح لي الاستثمار رؤية جديدة لمستقبلي المالي. وأفكر الآن أكثر في بناء الثروة. »",
      zh: "“投资让我对自己的财务未来有了新的认识。现在，我会更多地考虑积累财富。”",
    },
  },
  {
    name: "David Mwangi", region: "africa", countryCode: "KE",
    country: { fr: "Kenya", en: "Kenya", ar: "كينيا", zh: "肯尼亚" },
    quote: {
      fr: "« Je voulais diversifier mes sources de revenus. J'ai commencé à m'intéresser sérieusement aux investissements et à la gestion de mon capital. »",
      en: "“I wanted to diversify my sources of income. I began taking a serious interest in investing and managing my capital.”",
      ar: "« أردت تنويع مصادر دخلي. وبدأت أهتم بجدية بالاستثمار وإدارة رأسمالي. »",
      zh: "“我希望实现收入来源多元化，于是开始认真了解投资和资本管理。”",
    },
  },
  {
    name: "Grace Mbeki", region: "africa", countryCode: "ZA",
    country: { fr: "Afrique du Sud", en: "South Africa", ar: "جنوب أفريقيا", zh: "南非" },
    quote: {
      fr: "« Mon objectif était de préparer mon avenir et celui de ma famille. La discipline financière est devenue une priorité. »",
      en: "“My goal was to prepare for my future and my family's. Financial discipline has become a priority.”",
      ar: "« كان هدفي الاستعداد لمستقبلي ومستقبل عائلتي. وأصبح الانضباط المالي أولوية. »",
      zh: "“我的目标是为自己和家人的未来做好准备。财务自律已经成为我的优先事项。”",
    },
  },
  {
    name: "Youssef Benali", region: "africa", countryCode: "MA",
    country: { fr: "Maroc", en: "Morocco", ar: "المغرب", zh: "摩洛哥" },
    quote: {
      fr: "« Je voulais transformer mes ambitions en projets concrets. Mon parcours financier m'a appris l'importance de la patience et de la stratégie. »",
      en: "“I wanted to turn my ambitions into tangible projects. My financial journey has taught me the importance of patience and strategy.”",
      ar: "« أردت تحويل طموحاتي إلى مشاريع ملموسة. وقد علّمتني مسيرتي المالية أهمية الصبر والتخطيط. »",
      zh: "“我希望把抱负变成具体项目。这段财务历程让我懂得了耐心和策略的重要性。”",
    },
  },
  {
    name: "Li Wei", region: "asia", countryCode: "CN",
    country: { fr: "Chine", en: "China", ar: "الصين", zh: "中国" },
    quote: {
      fr: "« La croissance du capital est un objectif qui demande de la discipline. J'accorde beaucoup d'importance à ma stratégie d'investissement. »",
      en: "“Growing capital requires discipline. I place great importance on my investment strategy.”",
      ar: "« يتطلب نمو رأس المال الانضباط. وأولي أهمية كبيرة لاستراتيجيتي الاستثمارية. »",
      zh: "“资本增长需要自律。我非常重视自己的投资策略。”",
    },
  },
  {
    name: "Zhang Min", region: "asia", countryCode: "CN",
    country: { fr: "Chine", en: "China", ar: "الصين", zh: "中国" },
    quote: {
      fr: "« J'ai toujours considéré l'investissement comme un moyen de préparer mon avenir et de développer mon patrimoine. »",
      en: "“I have always seen investing as a way to prepare for my future and build my wealth.”",
      ar: "« لطالما اعتبرت الاستثمار وسيلة للاستعداد لمستقبلي وتنمية ثروتي. »",
      zh: "“我一直认为，投资是为未来做准备、积累财富的一种方式。”",
    },
  },
  {
    name: "Kenji Tanaka", region: "asia", countryCode: "JP",
    country: { fr: "Japon", en: "Japan", ar: "اليابان", zh: "日本" },
    quote: {
      fr: "« Construire un patrimoine solide demande du temps, de la méthode et une bonne gestion des risques. »",
      en: "“Building a solid portfolio takes time, a methodical approach, and sound risk management.”",
      ar: "« يتطلب بناء ثروة متينة وقتًا ونهجًا منهجيًا وإدارة جيدة للمخاطر. »",
      zh: "“构建稳健的资产需要时间、方法和良好的风险管理。”",
    },
  },
  {
    name: "Priya Sharma", region: "asia", countryCode: "IN",
    country: { fr: "Inde", en: "India", ar: "الهند", zh: "印度" },
    quote: {
      fr: "« Mon ambition est de financer les études de mes enfants et de leur offrir davantage de possibilités. »",
      en: "“My ambition is to fund my children's education and give them more opportunities.”",
      ar: "« طموحي هو تمويل تعليم أطفالي ومنحهم فرصًا أكثر. »",
      zh: "“我的愿望是资助孩子们接受教育，并为他们提供更多机会。”",
    },
  },
  {
    name: "Mohammed Al-Farsi", region: "asia", countryCode: "OM",
    country: { fr: "Oman", en: "Oman", ar: "عُمان", zh: "阿曼" },
    quote: {
      fr: "« Mon objectif est de développer mon capital et de préparer de nouveaux projets entrepreneuriaux. »",
      en: "“My goal is to grow my capital and prepare for new entrepreneurial projects.”",
      ar: "« هدفي هو تنمية رأسمالي والاستعداد لمشاريع ريادية جديدة. »",
      zh: "“我的目标是发展资本，并为新的创业项目做准备。”",
    },
  },
  {
    name: "Thomas Moreau", region: "europe", countryCode: "FR",
    country: { fr: "France", en: "France", ar: "فرنسا", zh: "法国" },
    quote: {
      fr: "« Mon objectif était de constituer un patrimoine immobilier. Je considère l'investissement comme un outil pour préparer mes projets. »",
      en: "“My goal was to build a real-estate portfolio. I see investing as a tool to prepare for my projects.”",
      ar: "« كان هدفي تكوين محفظة عقارية. وأرى الاستثمار أداةً للاستعداد لمشاريعي. »",
      zh: "“我的目标是建立房地产资产。我把投资视为为各项计划做准备的工具。”",
    },
  },
  {
    name: "Camille Laurent", region: "europe", countryCode: "FR",
    country: { fr: "France", en: "France", ar: "فرنسا", zh: "法国" },
    quote: {
      fr: "« Je voulais faire évoluer ma situation financière et mieux organiser mon épargne. »",
      en: "“I wanted to improve my financial situation and manage my savings better.”",
      ar: "« أردت تحسين وضعي المالي وتنظيم مدخراتي بشكل أفضل. »",
      zh: "“我希望改善自己的财务状况，更好地规划储蓄。”",
    },
  },
  {
    name: "Luca Romano", region: "europe", countryCode: "IT",
    country: { fr: "Italie", en: "Italy", ar: "إيطاليا", zh: "意大利" },
    quote: {
      fr: "« L'investissement fait désormais partie de ma vision à long terme. Je souhaite construire quelque chose de durable. »",
      en: "“Investing is now part of my long-term vision. I want to build something lasting.”",
      ar: "« أصبح الاستثمار الآن جزءًا من رؤيتي طويلة الأجل. أريد بناء شيء مستدام. »",
      zh: "“投资如今已成为我长期规划的一部分。我希望建立可持续的事业。”",
    },
  },
  {
    name: "Sophie Müller", region: "europe", countryCode: "DE",
    country: { fr: "Allemagne", en: "Germany", ar: "ألمانيا", zh: "德国" },
    quote: {
      fr: "« Je privilégie une approche réfléchie de l'investissement et une gestion responsable de mon capital. »",
      en: "“I favor a considered approach to investing and responsible management of my capital.”",
      ar: "« أفضّل نهجًا مدروسًا في الاستثمار وإدارة مسؤولة لرأسمالي. »",
      zh: "“我倾向于审慎投资，并负责任地管理资本。”",
    },
  },
  {
    name: "Daniel García", region: "europe", countryCode: "ES",
    country: { fr: "Espagne", en: "Spain", ar: "إسبانيا", zh: "西班牙" },
    quote: {
      fr: "« Mon ambition est de développer plusieurs sources de revenus et de construire un avenir financier plus stable. »",
      en: "“My ambition is to develop multiple sources of income and build a more stable financial future.”",
      ar: "« طموحي هو تنويع مصادر دخلي وبناء مستقبل مالي أكثر استقرارًا. »",
      zh: "“我的目标是发展多种收入来源，建立更稳定的财务未来。”",
    },
  },
  {
    name: "James Anderson", region: "america", countryCode: "US",
    country: { fr: "États-Unis", en: "United States", ar: "الولايات المتحدة", zh: "美国" },
    quote: {
      fr: "« Mon objectif était de faire travailler mon capital pour financer mes futurs projets immobiliers et entrepreneuriaux. »",
      en: "“My goal was to put my capital to work to fund future real-estate and business projects.”",
      ar: "« كان هدفي تشغيل رأسمالي لتمويل مشاريعي العقارية والريادية المستقبلية. »",
      zh: "“我的目标是让资本发挥作用，为未来的房地产和创业项目提供资金。”",
    },
  },
  {
    name: "Olivia Martin", region: "america", countryCode: "US",
    country: { fr: "États-Unis", en: "United States", ar: "الولايات المتحدة", zh: "美国" },
    quote: {
      fr: "« Je souhaite construire une véritable indépendance financière et développer mon patrimoine sur le long terme. »",
      en: "“I want to build genuine financial independence and grow my wealth over the long term.”",
      ar: "« أطمح إلى تحقيق استقلال مالي حقيقي وتنمية ثروتي على المدى الطويل. »",
      zh: "“我希望实现真正的财务独立，并长期积累财富。”",
    },
  },
  {
    name: "Michael Johnson", region: "america", countryCode: "US",
    country: { fr: "États-Unis", en: "United States", ar: "الولايات المتحدة", zh: "美国" },
    quote: {
      fr: "« J'ai toujours voulu transformer mes ambitions professionnelles en projets d'investissement concrets. »",
      en: "“I have always wanted to turn my professional ambitions into concrete investment projects.”",
      ar: "« لطالما أردت تحويل طموحاتي المهنية إلى مشاريع استثمارية ملموسة. »",
      zh: "“我一直希望将职业抱负转化为具体的投资项目。”",
    },
  },
  {
    name: "Sofia Rodriguez", region: "america", countryCode: "MX",
    country: { fr: "Mexique", en: "Mexico", ar: "المكسيك", zh: "墨西哥" },
    quote: {
      fr: "« Je rêve de posséder plusieurs biens immobiliers et de transmettre un patrimoine à ma famille. »",
      en: "“I dream of owning several properties and passing wealth on to my family.”",
      ar: "« أحلم بامتلاك عدة عقارات ونقل ثروة إلى عائلتي. »",
      zh: "“我梦想拥有多处房产，并为家人留下财富。”",
    },
  },
  {
    name: "Carlos Oliveira", region: "america", countryCode: "BR",
    country: { fr: "Brésil", en: "Brazil", ar: "البرازيل", zh: "巴西" },
    quote: {
      fr: "« Mon objectif est de développer mon capital et de pouvoir investir dans ma propre entreprise. »",
      en: "“My goal is to grow my capital and be able to invest in my own business.”",
      ar: "« هدفي تنمية رأسمالي والتمكن من الاستثمار في مشروعي الخاص. »",
      zh: "“我的目标是发展资本，并有能力投资自己的企业。”",
    },
  },
  {
    name: "Alexander Petrov", region: "other", countryCode: "RU",
    country: { fr: "Russie", en: "Russia", ar: "روسيا", zh: "俄罗斯" },
    quote: {
      fr: "« La création de patrimoine est un objectif qui demande une vision à long terme et une bonne discipline. »",
      en: "“Building wealth is a goal that requires a long-term vision and strong discipline.”",
      ar: "« بناء الثروة هدف يتطلب رؤية طويلة الأجل وانضباطًا جيدًا. »",
      zh: "“积累财富需要长远眼光和良好的自律。”",
    },
  },
  {
    name: "Emily Wilson", region: "other", countryCode: "GB",
    country: { fr: "Royaume-Uni", en: "United Kingdom", ar: "المملكة المتحدة", zh: "英国" },
    quote: {
      fr: "« Je souhaite construire un avenir financier solide et donner vie à mes ambitions entrepreneuriales. »",
      en: "“I want to build a solid financial future and bring my entrepreneurial ambitions to life.”",
      ar: "« أطمح إلى بناء مستقبل مالي متين وتحقيق طموحاتي الريادية. »",
      zh: "“我希望建立稳健的财务未来，并实现创业抱负。”",
    },
  },
  {
    name: "Noah Williams", region: "other", countryCode: "CA",
    country: { fr: "Canada", en: "Canada", ar: "كندا", zh: "加拿大" },
    quote: {
      fr: "« Mon projet est de développer mon patrimoine et de préparer sereinement ma retraite. »",
      en: "“My plan is to grow my wealth and prepare for retirement with peace of mind.”",
      ar: "« خطتي هي تنمية ثروتي والاستعداد لتقاعدي براحة واطمئنان. »",
      zh: "“我的计划是积累财富，并从容地为退休生活做准备。”",
    },
  },
  {
    name: "Isabella Rossi", region: "other", countryCode: "AU",
    country: { fr: "Australie", en: "Australia", ar: "أستراليا", zh: "澳大利亚" },
    quote: {
      fr: "« Je considère l'investissement comme un moyen de préparer de nouvelles opportunités pour mon avenir. »",
      en: "“I see investing as a way to prepare for new opportunities in my future.”",
      ar: "« أرى الاستثمار وسيلة للاستعداد لفرص جديدة في مستقبلي. »",
      zh: "“我认为投资是为未来创造新机遇的一种方式。”",
    },
  },
  {
    name: "Ahmed Hassan", region: "other", countryCode: "EG",
    country: { fr: "Égypte", en: "Egypt", ar: "مصر", zh: "埃及" },
    quote: {
      fr: "« Mon ambition est de développer mon capital, de financer mes projets immobiliers et de construire un patrimoine familial. »",
      en: "“My ambition is to grow my capital, fund my real-estate projects, and build family wealth.”",
      ar: "« طموحي هو تنمية رأسمالي وتمويل مشاريعي العقارية وبناء ثروة عائلية. »",
      zh: "“我的目标是发展资本、为房地产项目提供资金，并积累家庭财富。”",
    },
  },
];

export const storyRegions = Object.fromEntries(
  Object.entries(baseStoryRegions).map(([region, text]) => [region, withAdditionalLocales(text)]),
) as Record<Region, ReturnType<typeof withAdditionalLocales<string>>>;

export const testimonialStories = baseTestimonialStories.map((story) => ({
  ...story,
  country: withAdditionalLocales(story.country),
  quote: withAdditionalLocales(story.quote),
}));
