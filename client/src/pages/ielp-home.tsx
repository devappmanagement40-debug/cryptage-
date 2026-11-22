import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  FileText,
  Megaphone,
  Play,
} from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import BannerCarousel from "@/components/banner-carousel";
import { HOME_BANNER_DEFAULT_IMAGES } from "@/lib/banner-defaults";
import { parseBannerImages } from "@/lib/banner-images";
import axiomGroupLogo from "@assets/generated_images/axiom-group-logo-transparent.png";
import homeFeatureImage from "@assets/generated_images/axiom-home-feature.jpg";
import dekraIso45001 from "@assets/dekra-iso-45001_1795345996606.png";
import aeoCertification from "@assets/aeo-certification_1795345996669.png";
import qualianorCertification from "@assets/qualianor-mainco_1795345996715.jpg";
import dekraIso14001 from "@assets/dekra-iso-14001_1795345996763.png";
import duluxPartner from "@assets/e00687d6d28aebc2774acdfa6f877473_1795345996816.png";
import "./axiom-home.css";

type HomeCopy = {
  bannerLabel: string;
  announcement: string;
  featureTitle: string;
  featurePending: string;
  profileTitle: string;
  profilePending: string;
  contentPending: string;
  videoTitle: string;
  videoPending: string;
  videoError: string;
  communityTitle: string;
  communityDescription: string;
  communityMember: string;
  communityLoading: string;
  communityError: string;
  communityEmpty: string;
  communityAction: string;
  informationTitle: string;
  informationPending: string;
  partnersTitle: string;
};

const COPY: Record<Lang, HomeCopy> = {
  fr: {
    bannerLabel: "Bannière Axiom",
    announcement: "Les annonces Axiom seront affichées ici après publication.",
    featureTitle: "Axiom Group",
    featurePending: "Présentation à compléter.",
    profileTitle: "Présentation de l’entreprise",
    profilePending: "Le texte officiel d’Axiom sera ajouté ici après validation.",
    contentPending: "Contenu à compléter",
    videoTitle: "Présentation de la plateforme",
    videoPending: "La vidéo de présentation sera affichée ici après son téléversement.",
    videoError: "Cette vidéo ne peut pas être lue sur cet appareil.",
    communityTitle: "Communauté Axiom",
    communityDescription: "Les membres récents de la communauté Axiom.",
    communityMember: "Membre Axiom",
    communityLoading: "Chargement des membres…",
    communityError: "La liste des membres n’est pas disponible pour le moment.",
    communityEmpty: "Aucun membre à afficher pour le moment.",
    communityAction: "Voir mon équipe",
    informationTitle: "Informations officielles",
    informationPending: "Les coordonnées et documents vérifiés seront ajoutés ici.",
    partnersTitle: "Nos partenaires",
  },
  en: {
    bannerLabel: "Axiom banner",
    announcement: "Axiom announcements will appear here after publication.",
    featureTitle: "Axiom Group",
    featurePending: "Presentation to be completed.",
    profileTitle: "Company profile",
    profilePending: "Approved Axiom company copy will be added here.",
    contentPending: "Content pending",
    videoTitle: "Platform presentation",
    videoPending: "The presentation video will appear here after upload.",
    videoError: "This video cannot be played on this device.",
    communityTitle: "Axiom community",
    communityDescription: "Recent members of the Axiom community.",
    communityMember: "Axiom member",
    communityLoading: "Loading members…",
    communityError: "The member list is not available right now.",
    communityEmpty: "There are no members to show yet.",
    communityAction: "View my team",
    informationTitle: "Official information",
    informationPending: "Verified contact details and documents will be added here.",
    partnersTitle: "Our partners",
  },
  ar: {
    bannerLabel: "لافتة أكسيوم",
    announcement: "ستظهر إعلانات أكسيوم هنا بعد نشرها.",
    featureTitle: "مجموعة أكسيوم",
    featurePending: "العرض قيد الإعداد.",
    profileTitle: "نبذة عن الشركة",
    profilePending: "ستُضاف المعلومات الرسمية عن أكسيوم هنا بعد اعتمادها.",
    contentPending: "المحتوى قيد الإعداد",
    videoTitle: "عرض المنصة",
    videoPending: "سيظهر فيديو العرض هنا بعد رفعه.",
    videoError: "تعذّر تشغيل هذا الفيديو على هذا الجهاز.",
    communityTitle: "مجتمع أكسيوم",
    communityDescription: "أحدث أعضاء مجتمع أكسيوم.",
    communityMember: "عضو أكسيوم",
    communityLoading: "جارٍ تحميل الأعضاء…",
    communityError: "قائمة الأعضاء غير متاحة حالياً.",
    communityEmpty: "لا يوجد أعضاء لعرضهم حالياً.",
    communityAction: "عرض فريقي",
    informationTitle: "المعلومات الرسمية",
    informationPending: "ستُضاف بيانات الاتصال والوثائق المعتمدة هنا.",
    partnersTitle: "شركاؤنا",
  },
  zh: {
    bannerLabel: "Axiom 横幅",
    announcement: "Axiom 公告将在发布后显示在这里。",
    featureTitle: "Axiom Group",
    featurePending: "介绍内容待补充。",
    profileTitle: "企业介绍",
    profilePending: "经确认的 Axiom 企业介绍将在此处发布。",
    contentPending: "内容待补充",
    videoTitle: "平台介绍",
    videoPending: "介绍视频上传后将在此处播放。",
    videoError: "此设备无法播放该视频。",
    communityTitle: "Axiom 社区",
    communityDescription: "Axiom 社区的最新成员。",
    communityMember: "Axiom 成员",
    communityLoading: "正在加载成员…",
    communityError: "目前无法显示成员列表。",
    communityEmpty: "目前没有可显示的成员。",
    communityAction: "查看我的团队",
    informationTitle: "官方信息",
    informationPending: "经核实的联系方式和文件将在此处发布。",
    partnersTitle: "合作伙伴",
  },
};

const SAFE_HOME_VIDEO_URL = /^\/uploads\/home-videos\/home-video-[a-f0-9]{32}\.(?:mp4|webm)$/i;
type CommunityMember = { createdAt: string };
const COMMUNITY_LOCALES: Record<Lang, string> = {
  fr: "fr-FR",
  en: "en",
  ar: "ar",
  zh: "zh-CN",
};

function formatCommunityDate(value: string, lang: Lang): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(COMMUNITY_LOCALES[lang], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

const PARTNERS = [
  { name: "DEKRA ISO 45001", src: dekraIso45001 },
  { name: "AEO Certification", src: aeoCertification },
  { name: "Qualianor RP Entreprise", src: qualianorCertification },
  { name: "DEKRA ISO 14001", src: dekraIso14001 },
  { name: "Dulux", src: duluxPartner, wide: true },
];

function HomePage() {
  const [, navigate] = useLocation();
  const { lang } = useI18n();
  const copy = COPY[lang];
  const [videoError, setVideoError] = useState(false);
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });
  const {
    data: communityMembers = [],
    isLoading: isCommunityLoading,
    isError: isCommunityError,
  } = useQuery<CommunityMember[]>({
    queryKey: ["/api/community/members"],
  });

  const bannerImages = useMemo(
    () => parseBannerImages(settings.axiomHomeBannerImages, HOME_BANNER_DEFAULT_IMAGES),
    [settings.axiomHomeBannerImages],
  );
  const configuredVideoUrl = settings.homePresentationVideoUrl || "";
  const videoUrl = SAFE_HOME_VIDEO_URL.test(configuredVideoUrl) ? configuredVideoUrl : "";

  useEffect(() => {
    setVideoError(false);
  }, [videoUrl]);

  return (
    <main
      className="ielp-home-page axiom-home-page"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      data-testid="axiom-home-page"
    >
      <div className="ielp-home-shell axiom-home-shell">
        <header className="ielp-home-header axiom-home-header">
          <a
            className="axiom-home-brand"
            href="/"
            aria-label="Axiom Group"
            onClick={(event) => {
              event.preventDefault();
              navigate("/");
            }}
          >
            <img src={axiomGroupLogo} alt="Axiom Group" />
          </a>
          <div className="ielp-home-header__actions axiom-home-header__actions">
            <LanguagePicker variant="home" />
          </div>
        </header>

        <div className="axiom-home-content">
          <section className="axiom-home-banner" aria-label={copy.bannerLabel}>
            <BannerCarousel images={bannerImages} height={202} autoPlayMs={4200} rounded />
          </section>

          <div className="axiom-home-announcement" aria-label={copy.announcement}>
            <Megaphone size={18} aria-hidden="true" />
            <span>{copy.announcement}</span>
          </div>

          <section className="axiom-home-feature" aria-labelledby="axiom-home-feature-title">
            <div className="axiom-home-feature__copy">
              <span className="axiom-home-eyebrow">AXIOM GROUP</span>
              <h1 id="axiom-home-feature-title">{copy.featureTitle}</h1>
              <p>{copy.featurePending}</p>
            </div>
            <img
              className="axiom-home-feature__image"
              src={homeFeatureImage}
              alt=""
              aria-hidden="true"
            />
          </section>

          <section className="axiom-home-profile" aria-labelledby="axiom-home-profile-title">
            <div className="axiom-home-section-label">{copy.profileTitle}</div>
            <h2 id="axiom-home-profile-title">Axiom Group</h2>
            <p>{copy.profilePending}</p>
            <span className="axiom-home-pending">{copy.contentPending}</span>
          </section>

          <section className="axiom-home-video" aria-labelledby="axiom-home-video-title">
            <h2 id="axiom-home-video-title">{copy.videoTitle}</h2>
            {videoUrl && !videoError ? (
              <video
                key={videoUrl}
                className="axiom-home-video__player"
                controls
                playsInline
                preload="metadata"
                poster={homeFeatureImage}
                aria-label={copy.videoTitle}
                onError={() => setVideoError(true)}
              >
                <source
                  src={videoUrl}
                  type={videoUrl.endsWith(".webm") ? "video/webm" : "video/mp4"}
                />
              </video>
            ) : (
              <div
                className="axiom-home-video__empty"
                role={videoError ? "alert" : "status"}
                style={{ backgroundImage: `linear-gradient(rgba(5, 12, 23, .68), rgba(5, 12, 23, .78)), url("${homeFeatureImage}")` }}
              >
                <span className="axiom-home-video__play" aria-hidden="true">
                  <Play size={19} fill="currentColor" />
                </span>
                <span>{videoError ? copy.videoError : copy.videoPending}</span>
              </div>
            )}
          </section>

          <section className="axiom-home-community" aria-labelledby="axiom-home-community-title">
            <h2 id="axiom-home-community-title">{copy.communityTitle}</h2>
            <p className="axiom-home-community__intro">{copy.communityDescription}</p>
            <div className="axiom-home-community__list" aria-live="polite">
              {isCommunityLoading ? (
                <p className="axiom-home-community__state" role="status">{copy.communityLoading}</p>
              ) : isCommunityError ? (
                <p className="axiom-home-community__state" role="alert">{copy.communityError}</p>
              ) : communityMembers.length === 0 ? (
                <p className="axiom-home-community__state">{copy.communityEmpty}</p>
              ) : communityMembers.map((member, index) => {
                const formattedDate = formatCommunityDate(member.createdAt, lang);
                return (
                  <article
                    className="axiom-home-community__row"
                    key={`${member.createdAt}-${index}`}
                  >
                    <span className="axiom-home-community__icon" aria-hidden="true">
                      <img src={axiomGroupLogo} alt="" />
                    </span>
                    <span className="axiom-home-community__member">
                      <strong>{copy.communityMember}</strong>
                    </span>
                    <time
                      className="axiom-home-community__date"
                      dateTime={member.createdAt}
                      aria-label={`${copy.communityMember} ${formattedDate}`}
                    >
                      {formattedDate}
                    </time>
                  </article>
                );
              })}
            </div>
            <button
              className="axiom-home-community__action"
              type="button"
              onClick={() => navigate("/team")}
            >
              {copy.communityAction}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>

          <section className="axiom-home-information" aria-labelledby="axiom-home-information-title">
            <h2 id="axiom-home-information-title">{copy.informationTitle}</h2>
            <div className="axiom-home-information__card">
              <FileText size={19} aria-hidden="true" />
              <p>{copy.informationPending}</p>
            </div>
            <section className="axiom-home-partners" aria-labelledby="axiom-home-partners-title">
              <h2 id="axiom-home-partners-title">{copy.partnersTitle}</h2>
              <div className="axiom-home-partners__grid">
                {PARTNERS.map((partner) => (
                  <div
                    className={`axiom-home-partners__tile${partner.wide ? " axiom-home-partners__tile--wide" : ""}`}
                    key={partner.name}
                  >
                    <img src={partner.src} alt={partner.name} loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
            </section>
            <div className="axiom-home-footer">
              <img src={axiomGroupLogo} alt="" aria-hidden="true" />
              <span>Axiom Group</span>
            </div>
          </section>
        </div>
      </div>

      <FloatingSupport placement="home" />
    </main>
  );
}

export default HomePage;
