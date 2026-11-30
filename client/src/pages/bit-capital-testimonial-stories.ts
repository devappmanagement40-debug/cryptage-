import story01 from "../assets/testimonials/bit-capital-story-01.webp";
import story02 from "../assets/testimonials/bit-capital-story-02.webp";
import story03 from "../assets/testimonials/bit-capital-story-03.webp";
import story04 from "../assets/testimonials/bit-capital-story-04.webp";
import story05 from "../assets/testimonials/bit-capital-story-05.webp";
import story06 from "../assets/testimonials/bit-capital-story-06.webp";
import story07 from "../assets/testimonials/bit-capital-story-07.webp";
import story08 from "../assets/testimonials/bit-capital-story-08.webp";
import story09 from "../assets/testimonials/bit-capital-story-09.webp";
import story10 from "../assets/testimonials/bit-capital-story-10.webp";
import story11 from "../assets/testimonials/bit-capital-story-11.webp";
import story12 from "../assets/testimonials/bit-capital-story-12.webp";
import story13 from "../assets/testimonials/bit-capital-story-13.webp";
import story14 from "../assets/testimonials/bit-capital-story-14.webp";
import story15 from "../assets/testimonials/bit-capital-story-15.webp";
import story16 from "../assets/testimonials/bit-capital-story-16.webp";
import story17 from "../assets/testimonials/bit-capital-story-17.webp";
import story18 from "../assets/testimonials/bit-capital-story-18.webp";
import story19 from "../assets/testimonials/bit-capital-story-19.webp";
import story20 from "../assets/testimonials/bit-capital-story-20.webp";
import story21 from "../assets/testimonials/bit-capital-story-21.webp";
import story22 from "../assets/testimonials/bit-capital-story-22.webp";
import story23 from "../assets/testimonials/bit-capital-story-23.webp";
import story24 from "../assets/testimonials/bit-capital-story-24.webp";
import story25 from "../assets/testimonials/bit-capital-story-25.webp";
import story26 from "../assets/testimonials/bit-capital-story-26.webp";
import story27 from "../assets/testimonials/bit-capital-story-27.webp";
import story28 from "../assets/testimonials/bit-capital-story-28.webp";
import story29 from "../assets/testimonials/bit-capital-story-29.webp";
import story30 from "../assets/testimonials/bit-capital-story-30.webp";

type LocaleText = { fr: string; en: string; ar: string; zh: string };
type Region = "africa" | "asia" | "europe" | "america" | "other";
type Story = {
  name: string;
  portrait: string;
  region: Region;
  countryCode: string;
  country: LocaleText;
  scenario: LocaleText;
};

export const storyRegions: Record<Region, LocaleText> = {
  africa: { fr: "AFRIQUE", en: "AFRICA", ar: "أفريقيا", zh: "非洲" },
  asia: { fr: "ASIE", en: "ASIA", ar: "آسيا", zh: "亚洲" },
  europe: { fr: "EUROPE", en: "EUROPE", ar: "أوروبا", zh: "欧洲" },
  america: { fr: "AMÉRIQUE", en: "AMERICAS", ar: "الأمريكتان", zh: "美洲" },
  other: { fr: "AUTRES HORIZONS", en: "OTHER REGIONS", ar: "مناطق أخرى", zh: "其他地区" },
};

export const testimonialStories: Story[] = [
  {
    name: "Koffi Jean-Marc", portrait: story01, region: "africa", countryCode: "CI",
    country: { fr: "Côte d’Ivoire", en: "Côte d’Ivoire", ar: "ساحل العاج", zh: "科特迪瓦" },
    scenario: {
      fr: "Koffi pourrait envisager un plan d’épargne pour préparer le financement de sa future maison.",
      en: "Koffi might consider a savings plan to prepare for financing a future home.",
      ar: "قد يفكر كوفي في خطة ادخار للاستعداد لتمويل منزله المستقبلي.",
      zh: "科菲或可考虑制定储蓄计划，为未来购房作准备。",
    },
  },
  {
    name: "Aminata Diallo", portrait: story02, region: "africa", countryCode: "SN",
    country: { fr: "Sénégal", en: "Senegal", ar: "السنغال", zh: "塞内加尔" },
    scenario: {
      fr: "Aminata pourrait réfléchir à la façon de répartir son épargne entre ses projets personnels et ses objectifs de long terme.",
      en: "Aminata might consider how to allocate savings between personal projects and longer-term goals.",
      ar: "قد تدرس أميناتا كيفية توزيع مدخراتها بين مشاريعها الشخصية وأهدافها طويلة الأجل.",
      zh: "阿米娜塔或可考虑如何在个人计划与长期目标之间安排储蓄。",
    },
  },
  {
    name: "Samuel Okafor", portrait: story03, region: "africa", countryCode: "NG",
    country: { fr: "Nigeria", en: "Nigeria", ar: "نيجيريا", zh: "尼日利亚" },
    scenario: {
      fr: "Samuel pourrait comparer différentes façons de répartir son capital selon ses priorités financières.",
      en: "Samuel might compare different ways to allocate capital in line with his financial priorities.",
      ar: "قد يقارن صامويل بين طرق مختلفة لتوزيع رأسماله بما يتوافق مع أولوياته المالية.",
      zh: "塞缪尔或可比较不同的资本配置方式，以配合自己的财务重点。",
    },
  },
  {
    name: "Nadia Nsimba", portrait: story04, region: "africa", countryCode: "CD",
    country: { fr: "RD Congo", en: "DR Congo", ar: "جمهورية الكونغو الديمقراطية", zh: "刚果（金）" },
    scenario: {
      fr: "Nadia pourrait structurer un plan financier à long terme en vue d’une plus grande autonomie.",
      en: "Nadia might build a long-term financial plan with greater independence in mind.",
      ar: "قد تضع ناديا خطة مالية طويلة الأجل تطلعًا إلى مزيد من الاستقلالية.",
      zh: "娜迪娅或可制定长期财务计划，以实现更大的自主性。",
    },
  },
  {
    name: "Kwame Mensah", portrait: story05, region: "africa", countryCode: "GH",
    country: { fr: "Ghana", en: "Ghana", ar: "غانا", zh: "加纳" },
    scenario: {
      fr: "Kwame pourrait organiser la gestion de son capital autour d’objectifs patrimoniaux de long terme.",
      en: "Kwame might organize capital management around longer-term wealth-planning goals.",
      ar: "قد ينظم كوامي إدارة رأسماله حول أهداف طويلة الأجل لبناء الأصول.",
      zh: "夸梅或可围绕长期资产规划目标来安排资本管理。",
    },
  },
  {
    name: "Moussa Traoré", portrait: story06, region: "africa", countryCode: "ML",
    country: { fr: "Mali", en: "Mali", ar: "مالي", zh: "马里" },
    scenario: {
      fr: "Moussa pourrait étudier les options de financement adaptées au lancement de son activité.",
      en: "Moussa might explore financing options suited to starting a business.",
      ar: "قد يدرس موسى خيارات التمويل المناسبة لبدء نشاطه التجاري.",
      zh: "穆萨或可研究适合启动业务的融资方案。",
    },
  },
  {
    name: "Fatima Zongo", portrait: story07, region: "africa", countryCode: "BF",
    country: { fr: "Burkina Faso", en: "Burkina Faso", ar: "بوركينا فاسو", zh: "布基纳法索" },
    scenario: {
      fr: "Fatima pourrait explorer des pistes de planification patrimoniale pour préparer son avenir financier.",
      en: "Fatima might explore wealth-planning ideas to prepare for her financial future.",
      ar: "قد تستكشف فاطمة أفكارًا للتخطيط للأصول استعدادًا لمستقبلها المالي.",
      zh: "法蒂玛或可探索资产规划思路，为自己的财务未来作准备。",
    },
  },
  {
    name: "David Mwangi", portrait: story08, region: "africa", countryCode: "KE",
    country: { fr: "Kenya", en: "Kenya", ar: "كينيا", zh: "肯尼亚" },
    scenario: {
      fr: "David pourrait examiner différentes pistes de diversification et leurs implications pour la gestion de son capital.",
      en: "David might examine diversification ideas and what they could mean for capital management.",
      ar: "قد يدرس ديفيد خيارات التنويع وما قد تعنيه لإدارة رأس المال.",
      zh: "戴维或可研究多元化思路及其对资本管理的影响。",
    },
  },
  {
    name: "Grace Mbeki", portrait: story09, region: "africa", countryCode: "ZA",
    country: { fr: "Afrique du Sud", en: "South Africa", ar: "جنوب أفريقيا", zh: "南非" },
    scenario: {
      fr: "Grace pourrait établir un cadre de planification financière qui tienne compte des besoins de sa famille.",
      en: "Grace might set a financial-planning framework that takes her family's needs into account.",
      ar: "قد تضع غريس إطارًا للتخطيط المالي يراعي احتياجات أسرتها.",
      zh: "格蕾丝或可制定兼顾家庭需求的财务规划框架。",
    },
  },
  {
    name: "Youssef Benali", portrait: story10, region: "africa", countryCode: "MA",
    country: { fr: "Maroc", en: "Morocco", ar: "المغرب", zh: "摩洛哥" },
    scenario: {
      fr: "Youssef pourrait définir des étapes financières réfléchies pour donner forme à ses projets futurs.",
      en: "Youssef might set considered financial milestones for shaping future projects.",
      ar: "قد يحدد يوسف مراحل مالية مدروسة لتشكيل مشاريعه المستقبلية.",
      zh: "优素福或可设定审慎的财务阶段目标，逐步规划未来项目。",
    },
  },
  {
    name: "Li Wei", portrait: story11, region: "asia", countryCode: "CN",
    country: { fr: "Chine", en: "China", ar: "الصين", zh: "中国" },
    scenario: {
      fr: "Li Wei pourrait réfléchir à une stratégie de gestion du capital alignée sur ses priorités à long terme.",
      en: "Li Wei might consider a capital-management strategy aligned with longer-term priorities.",
      ar: "قد يفكر لي وي في استراتيجية لإدارة رأس المال تتوافق مع أولوياته طويلة الأجل.",
      zh: "李伟或可考虑制定与长期重点相符的资本管理策略。",
    },
  },
  {
    name: "Zhang Min", portrait: story12, region: "asia", countryCode: "CN",
    country: { fr: "Chine", en: "China", ar: "الصين", zh: "中国" },
    scenario: {
      fr: "Zhang Min pourrait envisager une feuille de route patrimoniale pour préparer ses projets d’avenir.",
      en: "Zhang Min might consider a wealth-planning roadmap for future goals.",
      ar: "قد تضع تشانغ مين خارطة طريق لبناء الأصول استعدادًا لأهدافها المستقبلية.",
      zh: "张敏或可考虑制定资产规划路线图，为未来目标作准备。",
    },
  },
  {
    name: "Kenji Tanaka", portrait: story13, region: "asia", countryCode: "JP",
    country: { fr: "Japon", en: "Japan", ar: "اليابان", zh: "日本" },
    scenario: {
      fr: "Kenji pourrait comparer des approches de diversification et de gestion des risques adaptées à son horizon.",
      en: "Kenji might compare diversification and risk-management approaches suited to his time horizon.",
      ar: "قد يقارن كينجي بين أساليب التنويع وإدارة المخاطر المناسبة لأفقه الزمني.",
      zh: "健司或可比较适合其投资期限的多元化与风险管理方式。",
    },
  },
  {
    name: "Priya Sharma", portrait: story14, region: "asia", countryCode: "IN",
    country: { fr: "Inde", en: "India", ar: "الهند", zh: "印度" },
    scenario: {
      fr: "Priya pourrait planifier une épargne dédiée aux études de ses enfants et à leurs futures possibilités.",
      en: "Priya might plan dedicated savings for her children's education and future opportunities.",
      ar: "قد تخطط بريا لادخار مخصص لتعليم أطفالها والفرص المستقبلية المتاحة لهم.",
      zh: "普里娅或可为孩子的教育与未来机会规划专项储蓄。",
    },
  },
  {
    name: "Mohammed Al-Farsi", portrait: story15, region: "asia", countryCode: "OM",
    country: { fr: "Oman", en: "Oman", ar: "عُمان", zh: "阿曼" },
    scenario: {
      fr: "Mohammed pourrait structurer son capital en fonction de ses projets entrepreneuriaux envisagés.",
      en: "Mohammed might structure his capital around potential entrepreneurial projects.",
      ar: "قد ينظم محمد رأسماله بما يتناسب مع مشاريعه الريادية المحتملة.",
      zh: "穆罕默德或可围绕潜在创业项目安排资本。",
    },
  },
  {
    name: "Thomas Moreau", portrait: story16, region: "europe", countryCode: "FR",
    country: { fr: "France", en: "France", ar: "فرنسا", zh: "法国" },
    scenario: {
      fr: "Thomas pourrait étudier un plan financier à long terme en vue de futurs projets immobiliers.",
      en: "Thomas might explore a long-term financial plan for potential real-estate projects.",
      ar: "قد يدرس توما خطة مالية طويلة الأجل لمشاريع عقارية محتملة.",
      zh: "托马斯或可研究长期财务规划，为潜在房地产项目作准备。",
    },
  },
  {
    name: "Camille Laurent", portrait: story17, region: "europe", countryCode: "FR",
    country: { fr: "France", en: "France", ar: "فرنسا", zh: "法国" },
    scenario: {
      fr: "Camille pourrait clarifier ses priorités financières et organiser son épargne en conséquence.",
      en: "Camille might clarify financial priorities and organize savings accordingly.",
      ar: "قد تحدد كاميل أولوياتها المالية وتنظم مدخراتها وفقًا لذلك.",
      zh: "卡米耶或可厘清财务重点，并据此安排储蓄。",
    },
  },
  {
    name: "Luca Romano", portrait: story18, region: "europe", countryCode: "IT",
    country: { fr: "Italie", en: "Italy", ar: "إيطاليا", zh: "意大利" },
    scenario: {
      fr: "Luca pourrait intégrer des choix d’investissement réfléchis à ses objectifs de long terme.",
      en: "Luca might consider thoughtful investment choices as part of his longer-term goals.",
      ar: "قد يدرج لوكا خيارات استثمار مدروسة ضمن أهدافه طويلة الأجل.",
      zh: "卢卡或可将审慎的投资选择纳入长期目标。",
    },
  },
  {
    name: "Sophie Müller", portrait: story19, region: "europe", countryCode: "DE",
    country: { fr: "Allemagne", en: "Germany", ar: "ألمانيا", zh: "德国" },
    scenario: {
      fr: "Sophie pourrait comparer des options d’investissement en tenant compte de la gestion des risques.",
      en: "Sophie might compare investment options while taking risk management into account.",
      ar: "قد تقارن صوفي بين خيارات الاستثمار مع مراعاة إدارة المخاطر.",
      zh: "索菲或可在考虑风险管理的同时比较不同投资选项。",
    },
  },
  {
    name: "Daniel García", portrait: story20, region: "europe", countryCode: "ES",
    country: { fr: "Espagne", en: "Spain", ar: "إسبانيا", zh: "西班牙" },
    scenario: {
      fr: "Daniel pourrait étudier des pistes de diversification pour planifier son avenir financier.",
      en: "Daniel might explore diversification ideas as part of planning his financial future.",
      ar: "قد يدرس دانيال خيارات التنويع ضمن تخطيطه لمستقبله المالي.",
      zh: "丹尼尔或可在规划财务未来时研究多元化思路。",
    },
  },
  {
    name: "James Anderson", portrait: story21, region: "america", countryCode: "US",
    country: { fr: "États-Unis", en: "United States", ar: "الولايات المتحدة", zh: "美国" },
    scenario: {
      fr: "James pourrait planifier l’allocation de son capital en fonction de projets immobiliers ou entrepreneuriaux futurs.",
      en: "James might plan capital allocation around potential future real-estate or business projects.",
      ar: "قد يخطط جيمس لتوزيع رأسماله بما يتناسب مع مشاريع عقارية أو تجارية مستقبلية محتملة.",
      zh: "詹姆斯或可围绕未来可能的房地产或商业项目规划资本配置。",
    },
  },
  {
    name: "Olivia Martin", portrait: story22, region: "america", countryCode: "US",
    country: { fr: "États-Unis", en: "United States", ar: "الولايات المتحدة", zh: "美国" },
    scenario: {
      fr: "Olivia pourrait définir des objectifs patrimoniaux de long terme en vue d’une plus grande autonomie financière.",
      en: "Olivia might set long-term wealth goals with greater financial independence in mind.",
      ar: "قد تحدد أوليفيا أهدافًا طويلة الأجل لبناء الأصول تطلعًا إلى استقلال مالي أكبر.",
      zh: "奥利维娅或可设定长期资产目标，以实现更大的财务自主。",
    },
  },
  {
    name: "Michael Johnson", portrait: story23, region: "america", countryCode: "US",
    country: { fr: "États-Unis", en: "United States", ar: "الولايات المتحدة", zh: "美国" },
    scenario: {
      fr: "Michael pourrait examiner comment relier ses ambitions professionnelles à de futurs projets d’investissement.",
      en: "Michael might consider how his professional ambitions could connect with future investment projects.",
      ar: "قد يدرس مايكل كيفية ربط طموحاته المهنية بمشاريع استثمارية مستقبلية.",
      zh: "迈克尔或可思考如何将职业抱负与未来投资计划相结合。",
    },
  },
  {
    name: "Sofia Rodriguez", portrait: story24, region: "america", countryCode: "MX",
    country: { fr: "Mexique", en: "Mexico", ar: "المكسيك", zh: "墨西哥" },
    scenario: {
      fr: "Sofia pourrait explorer une planification patrimoniale liée à de futurs projets immobiliers et familiaux.",
      en: "Sofia might explore wealth planning around potential real-estate and family goals.",
      ar: "قد تستكشف صوفيا تخطيط الأصول بما يرتبط بأهداف عقارية وأسرية محتملة.",
      zh: "索菲娅或可围绕潜在的房地产与家庭目标研究资产规划。",
    },
  },
  {
    name: "Carlos Oliveira", portrait: story25, region: "america", countryCode: "BR",
    country: { fr: "Brésil", en: "Brazil", ar: "البرازيل", zh: "巴西" },
    scenario: {
      fr: "Carlos pourrait examiner les besoins en capital de son entreprise et les options de financement possibles.",
      en: "Carlos might review his business's capital needs and possible financing options.",
      ar: "قد يراجع كارلوس احتياجات مشروعه من رأس المال وخيارات التمويل الممكنة.",
      zh: "卡洛斯或可评估其业务的资本需求与可行融资方案。",
    },
  },
  {
    name: "Alexander Petrov", portrait: story26, region: "other", countryCode: "RU",
    country: { fr: "Russie", en: "Russia", ar: "روسيا", zh: "俄罗斯" },
    scenario: {
      fr: "Alexander pourrait établir des repères de long terme pour structurer ses objectifs patrimoniaux.",
      en: "Alexander might set long-term milestones to organize his wealth-planning goals.",
      ar: "قد يحدد ألكسندر معالم طويلة الأجل لتنظيم أهدافه المتعلقة ببناء الأصول.",
      zh: "亚历山大或可设定长期阶段目标，以梳理资产规划方向。",
    },
  },
  {
    name: "Emily Wilson", portrait: story27, region: "other", countryCode: "GB",
    country: { fr: "Royaume-Uni", en: "United Kingdom", ar: "المملكة المتحدة", zh: "英国" },
    scenario: {
      fr: "Emily pourrait intégrer ses ambitions entrepreneuriales à une planification financière de long terme.",
      en: "Emily might include entrepreneurial ambitions in a longer-term financial plan.",
      ar: "قد تدرج إميلي طموحاتها الريادية ضمن خطة مالية طويلة الأجل.",
      zh: "艾米莉或可将创业抱负纳入长期财务规划。",
    },
  },
  {
    name: "Noah Williams", portrait: story28, region: "other", countryCode: "CA",
    country: { fr: "Canada", en: "Canada", ar: "كندا", zh: "加拿大" },
    scenario: {
      fr: "Noah pourrait planifier ses besoins à la retraite et réfléchir aux moyens de préparer cette étape.",
      en: "Noah might plan for retirement needs and consider ways to prepare for that stage.",
      ar: "قد يخطط نوح لاحتياجات التقاعد ويفكر في سبل الاستعداد لهذه المرحلة.",
      zh: "诺亚或可规划退休后的需求，并考虑为这一阶段作准备。",
    },
  },
  {
    name: "Isabella Rossi", portrait: story29, region: "other", countryCode: "AU",
    country: { fr: "Australie", en: "Australia", ar: "أستراليا", zh: "澳大利亚" },
    scenario: {
      fr: "Isabella pourrait explorer des options de diversification pour préparer de futures possibilités.",
      en: "Isabella might explore diversification options in preparation for future opportunities.",
      ar: "قد تستكشف إيزابيلا خيارات التنويع استعدادًا لفرص مستقبلية.",
      zh: "伊莎贝拉或可研究多元化选项，为未来机遇作准备。",
    },
  },
  {
    name: "Ahmed Hassan", portrait: story30, region: "other", countryCode: "EG",
    country: { fr: "Égypte", en: "Egypt", ar: "مصر", zh: "埃及" },
    scenario: {
      fr: "Ahmed pourrait planifier son capital autour de projets immobiliers et d’objectifs patrimoniaux familiaux.",
      en: "Ahmed might plan his capital around real-estate projects and family wealth goals.",
      ar: "قد يخطط أحمد لرأسماله بما يتناسب مع مشاريع عقارية وأهداف أسرية لبناء الأصول.",
      zh: "艾哈迈德或可围绕房地产项目与家庭资产目标规划资本。",
    },
  },
];
