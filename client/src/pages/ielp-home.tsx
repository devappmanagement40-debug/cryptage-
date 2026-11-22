import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CircleHelp,
  CircleUserRound,
  FileText,
  Megaphone,
  Play,
  UsersRound,
} from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import { FloatingCheckin } from "@/components/floating-checkin";
import { FloatingWheel } from "@/components/floating-wheel";
import BannerCarousel from "@/components/banner-carousel";
import { HOME_BANNER_DEFAULT_IMAGES } from "@/lib/banner-defaults";
import { parseBannerImages } from "@/lib/banner-images";
import axiomGroupLogo from "@assets/generated_images/axiom-group-logo-transparent.png";
import homeFeatureImage from "@assets/generated_images/axiom-home-feature.jpg";
import "./axiom-home.css";

type HomeCopy = {
  customerService: string;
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
  communityPending: string;
  communityAction: string;
  informationTitle: string;
  informationPending: string;
  checkinTitle: string;
};

const COPY: Record<Lang, HomeCopy> = {
  fr: {
    customerService: "Service client",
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
    communityPending: "Les informations publiques de la communauté seront ajoutées après validation.",
    communityAction: "Voir mon équipe",
    informationTitle: "Informations officielles",
    informationPending: "Les coordonnées et documents vérifiés seront ajoutés ici.",
    checkinTitle: "Pointage quotidien",
  },
  en: {
    customerService: "Customer service",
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
    communityPending: "Approved public community information will be added here.",
    communityAction: "View my team",
    informationTitle: "Official information",
    informationPending: "Verified contact details and documents will be added here.",
    checkinTitle: "Daily check-in",
  },
  ar: {
    customerService: "خدمة العملاء",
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
    communityPending: "ستُضاف معلومات المجتمع العامة بعد اعتمادها.",
    communityAction: "عرض فريقي",
    informationTitle: "المعلومات الرسمية",
    informationPending: "ستُضاف بيانات الاتصال والوثائق المعتمدة هنا.",
    checkinTitle: "تسجيل الحضور اليومي",
  },
  zh: {
    customerService: "客户服务",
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
    communityPending: "经确认的社区公开信息将在此处发布。",
    communityAction: "查看我的团队",
    informationTitle: "官方信息",
    informationPending: "经核实的联系方式和文件将在此处发布。",
    checkinTitle: "每日签到",
  },
};

const SAFE_HOME_VIDEO_URL = /^\/uploads\/home-videos\/home-video-[a-f0-9]{32}\.(?:mp4|webm)$/i;

function HomePage() {
  const [, navigate] = useLocation();
  const { lang } = useI18n();
  const copy = COPY[lang];
  const [videoError, setVideoError] = useState(false);
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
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
            <button
              className="ielp-home-chat-top axiom-home-chat-top"
              type="button"
              onClick={() => navigate("/service")}
              aria-label={copy.customerService}
              data-testid="button-home-chat"
            >
              <CircleHelp size={21} strokeWidth={2} aria-hidden="true" />
            </button>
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
            <p className="axiom-home-community__intro">{copy.communityPending}</p>
            <div className="axiom-home-community__list">
              {[0, 1, 2].map((item) => (
                <div className="axiom-home-community__row" key={item}>
                  <span className="axiom-home-community__icon" aria-hidden="true">
                    <CircleUserRound size={19} />
                  </span>
                  <span className="axiom-home-community__line" aria-hidden="true" />
                  <span className="axiom-home-community__pending">{copy.contentPending}</span>
                </div>
              ))}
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
            <div className="axiom-home-footer">
              <img src={axiomGroupLogo} alt="" aria-hidden="true" />
              <span>Axiom Group</span>
            </div>
          </section>
        </div>
      </div>

      <FloatingSupport placement="home" />
      <FloatingWheel bottomOffset={84} />
      <FloatingCheckin label={copy.checkinTitle} bottomOffset={24} />
    </main>
  );
}

export default HomePage;
