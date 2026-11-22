import type { Lang } from "@/lib/i18n";

export type AxiomPresentationCopy = {
  cardTitle: string;
  pageTitle: string;
  excerpt: string;
  paragraphs: string[];
  openLabel: string;
  backLabel: string;
};

export const AXIOM_PRESENTATION: Record<Lang, AxiomPresentationCopy> = {
  fr: {
    cardTitle: "Profil de l’entreprise",
    pageTitle: "Présentation d’Axiom",
    excerpt: "Axiom Group réunit les informations et les fonctionnalités de sa plateforme dans un espace simple à parcourir.",
    paragraphs: [
      "Bienvenue sur la plateforme Axiom Group. Cette page présente les informations générales et les fonctionnalités accessibles depuis votre espace.",
      "Parcourez les différentes rubriques pour découvrir les services disponibles et retrouver les informations utiles.",
      "Chaque section vous guide vers les détails liés à ses fonctionnalités. Vous pouvez revenir à l’accueil à tout moment pour poursuivre votre navigation.",
    ],
    openLabel: "Lire la présentation",
    backLabel: "Retour à l’accueil",
  },
  en: {
    cardTitle: "Company profile",
    pageTitle: "About Axiom",
    excerpt: "Axiom Group brings the platform’s information and features together in one easy-to-browse space.",
    paragraphs: [
      "Welcome to the Axiom Group platform. This page introduces the general information and features available in your account.",
      "Browse the different sections to discover available services and find useful information.",
      "Each section guides you to details about its features. You can return home at any time to continue browsing.",
    ],
    openLabel: "Read the presentation",
    backLabel: "Back to home",
  },
  ar: {
    cardTitle: "نبذة عن الشركة",
    pageTitle: "نبذة عن أكسيوم",
    excerpt: "تجمع أكسيوم جروب معلومات المنصة وميزاتها في مساحة واحدة سهلة التصفح.",
    paragraphs: [
      "مرحبًا بك في منصة أكسيوم جروب. تعرض هذه الصفحة معلومات عامة وميزات متاحة في حسابك.",
      "تصفّح الأقسام المختلفة لاكتشاف الخدمات المتاحة والعثور على المعلومات المفيدة.",
      "يرشدك كل قسم إلى التفاصيل المرتبطة بميزاته. يمكنك العودة إلى الصفحة الرئيسية في أي وقت لمتابعة التصفح.",
    ],
    openLabel: "اقرأ العرض",
    backLabel: "العودة إلى الرئيسية",
  },
  zh: {
    cardTitle: "企业介绍",
    pageTitle: "关于 Axiom",
    excerpt: "Axiom Group 将平台信息和功能集中在一个便于浏览的空间中。",
    paragraphs: [
      "欢迎使用 Axiom Group 平台。本页面介绍您账户中可查看的信息和功能。",
      "浏览不同栏目，了解可用服务并查找所需信息。",
      "每个栏目都会提供相应功能的详细信息。您可以随时返回首页继续浏览。",
    ],
    openLabel: "阅读介绍",
    backLabel: "返回首页",
  },
};
