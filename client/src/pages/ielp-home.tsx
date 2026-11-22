import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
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
    communityTitle: "Liste des membres",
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
    communityTitle: "Member list",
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
    communityTitle: "قائمة الأعضاء",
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
    communityTitle: "成员列表",
    partnersTitle: "合作伙伴",
  },
};

const SAFE_HOME_VIDEO_URL = /^\/uploads\/home-videos\/home-video-[a-f0-9]{32}\.(?:mp4|webm)$/i;
const COMMUNITY_EMAIL_CONTACTS = [
  "jea*****ssi@gmail.com",
  "mar*****ore@gmail.com",
  "dav*****ffi@gmail.com",
  "pau*****sah@gmail.com",
  "ale*****llo@gmail.com",
  "jun*****one@gmail.com",
  "emm*****yao@gmail.com",
  "chr*****mba@gmail.com",
  "mic*****ara@gmail.com",
  "dan*****jei@gmail.com",
  "ste*****ame@gmail.com",
  "pat*****ure@gmail.com",
  "rol*****kam@gmail.com",
  "arn*****ffi@gmail.com",
  "ced*****ble@gmail.com",
  "kev*****ago@gmail.com",
  "fra*****nan@gmail.com",
  "bri*****yao@gmail.com",
  "ric*****dio@gmail.com",
  "eri*****san@gmail.com",
  "san*****one@gmail.com",
  "gra*****ogo@gmail.com",
  "est*****llo@gmail.com",
  "mar*****ssi@gmail.com",
  "lin*****ore@gmail.com",
  "glo*****ffi@gmail.com",
  "jul*****sah@gmail.com",
  "sar*****nan@gmail.com",
  "elo*****yao@gmail.com",
  "ami*****ure@gmail.com",
];
const COMMUNITY_SAMPLE_AMOUNTS = [
  "$ 2 000,00",
  "$ 3 000,00",
  "$ 450,00",
  "$ 1 250,00",
  "$ 850,00",
  "$ 500,00",
  "$ 1 800,00",
  "$ 700,00",
];
const COMMUNITY_PHONE_CONTACTS = [
  "+225 01 ** ** 45 67",
  "+225 05 ** ** 56 78",
  "+225 07 ** ** 67 89",
  "+225 01 ** ** 78 90",
  "+225 05 ** ** 89 01",
  "+225 07 ** ** 90 12",
  "+225 01 ** ** 01 23",
  "+225 05 ** ** 12 34",
  "+58 412 *** 4567",
  "+58 414 *** 4567",
  "+58 424 *** 4567",
  "+58 426 *** 4567",
  "+58 412 *** 8901",
  "+58 414 *** 9012",
  "+58 424 *** 0123",
  "+58 426 *** 1234",
  "+216 20 ** 3456",
  "+216 55 ** 3456",
  "+216 22 ** 3456",
  "+216 99 ** 3456",
  "+216 25 ** 3456",
  "+216 53 ** 3456",
  "+216 29 ** 3456",
  "+216 59 ** 3456",
  "+961 70 *** 456",
  "+961 71 *** 456",
  "+961 76 *** 456",
  "+961 78 *** 456",
  "+961 81 *** 456",
  "+961 03 *** 456",
];
const DEMO_COMMUNITY_MEMBERS = COMMUNITY_EMAIL_CONTACTS.flatMap((contact, index) => {
  return [
    {
      contact,
      amount: COMMUNITY_SAMPLE_AMOUNTS[index % COMMUNITY_SAMPLE_AMOUNTS.length],
    },
    {
      contact: COMMUNITY_PHONE_CONTACTS[index],
      amount: COMMUNITY_SAMPLE_AMOUNTS[(index + 1) % COMMUNITY_SAMPLE_AMOUNTS.length],
    },
  ];
});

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
            <div
              className="axiom-home-community__list"
              role="region"
              aria-label={copy.communityTitle}
              tabIndex={0}
            >
              <div
                className="axiom-home-community__track"
                style={{ animationDuration: `${DEMO_COMMUNITY_MEMBERS.length * 2.8}s` }}
              >
                {[false, true].map((isDuplicate) => (
                  <div
                    className="axiom-home-community__sequence"
                    aria-hidden={isDuplicate || undefined}
                    key={isDuplicate ? "duplicate" : "original"}
                  >
                    {DEMO_COMMUNITY_MEMBERS.map((member, index) => (
                      <article
                        className="axiom-home-community__row"
                        key={`${isDuplicate ? "duplicate" : "member"}-${index}`}
                      >
                        <span className="axiom-home-community__icon" aria-hidden="true">
                          <img src={axiomGroupLogo} alt="" />
                        </span>
                        <strong className="axiom-home-community__contact">{member.contact}</strong>
                        <span className="axiom-home-community__value">{member.amount}</span>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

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
        </div>
      </div>

      <FloatingSupport placement="home" />
    </main>
  );
}

export default HomePage;
