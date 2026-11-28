import { useEffect, useState } from "react";
import { ChevronLeft, Play } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useI18n, type Lang } from "@/lib/i18n";
import { FloatingSupport } from "@/components/floating-support";
import {
  AXIOM_PRESENTATION,
  DEFAULT_AXIOM_PRESENTATION_CONTENT,
  parseAxiomPresentationContent,
  type AxiomPresentationAccent,
  type AxiomPresentationBlock,
  type AxiomPresentationContent,
} from "@/lib/axiom-presentation";
import homeFeatureImage from "@assets/generated_images/axiom-home-feature.jpg";
import dekraIso45001 from "@assets/dekra-iso-45001_1795345996606.png";
import aeoCertification from "@assets/aeo-certification_1795345996669.png";
import qualianorCertification from "@assets/qualianor-mainco_1795345996715.jpg";
import dekraIso14001 from "@assets/dekra-iso-14001_1795345996763.png";
import duluxPartner from "@assets/e00687d6d28aebc2774acdfa6f877473_1795345996816.png";
import "./axiom-presentation.css";

const SAFE_HOME_VIDEO_URL = /^\/uploads\/home-videos\/home-video-[a-f0-9]{32}\.(?:mp4|webm)$/i;

const EXTRAS_COPY: Record<Lang, {
  videoTitle: string;
  videoPending: string;
  videoError: string;
  partnersTitle: string;
}> = {
  fr: {
    videoTitle: "Présentation de la plateforme",
    videoPending: "La vidéo de présentation sera affichée ici après son téléversement.",
    videoError: "Cette vidéo ne peut pas être lue sur cet appareil.",
    partnersTitle: "Nos partenaires",
  },
  en: {
    videoTitle: "Platform presentation",
    videoPending: "The presentation video will appear here after upload.",
    videoError: "This video cannot be played on this device.",
    partnersTitle: "Our partners",
  },
  ar: {
    videoTitle: "عرض المنصة",
    videoPending: "سيظهر فيديو العرض هنا بعد رفعه.",
    videoError: "تعذّر تشغيل هذا الفيديو على هذا الجهاز.",
    partnersTitle: "شركاؤنا",
  },
  zh: {
    videoTitle: "平台介绍",
    videoPending: "介绍视频上传后将在此处播放。",
    videoError: "此设备无法播放该视频。",
    partnersTitle: "合作伙伴",
  },
};

const PARTNERS = [
  { name: "DEKRA ISO 45001", src: dekraIso45001 },
  { name: "AEO Certification", src: aeoCertification },
  { name: "Qualianor RP Entreprise", src: qualianorCertification },
  { name: "DEKRA ISO 14001", src: dekraIso14001 },
  { name: "Dulux", src: duluxPartner, wide: true },
];

const ACCENT_CLASS: Record<AxiomPresentationAccent, string> = {
  cyan: "axiom-presentation-accent--cyan",
  lime: "axiom-presentation-accent--lime",
  blue: "axiom-presentation-accent--blue",
};

function PresentationBlock({ block }: { block: AxiomPresentationBlock }) {
  if (block.type === "divider") {
    return <hr className="axiom-presentation-divider" />;
  }

  if (block.type === "image") {
    if (!block.url) return null;
    return (
      <figure className="axiom-presentation-image">
        <img
          src={block.url}
          alt={block.caption || "Image de présentation Axiom"}
          loading="lazy"
        />
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
  }

  if (block.type === "heading") {
    return (
      <h3 className={`axiom-presentation-section-title ${ACCENT_CLASS[block.accent]}`}>
        {block.title}
      </h3>
    );
  }

  if (block.type === "benefit") {
    return (
      <section className="axiom-presentation-benefit">
        <h3 className={`axiom-presentation-section-title ${ACCENT_CLASS[block.accent]}`}>
          {block.title}
        </h3>
        {block.text && <p>{block.text}</p>}
      </section>
    );
  }

  return (
    <p className={block.type === "lead" ? "axiom-presentation-lead" : undefined}>
      {block.text}
    </p>
  );
}

export default function AboutPage() {
  const { lang } = useI18n();
  const [videoError, setVideoError] = useState(false);
  const { data: savedContent } = useQuery<AxiomPresentationContent>({
    queryKey: ["/api/axiom-presentation"],
  });
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });
  const copy = AXIOM_PRESENTATION[lang];
  const extrasCopy = EXTRAS_COPY[lang];
  const content = parseAxiomPresentationContent(
    savedContent ?? DEFAULT_AXIOM_PRESENTATION_CONTENT,
  )[lang];
  const configuredVideoUrl = settings.homePresentationVideoUrl || "";
  const videoUrl = SAFE_HOME_VIDEO_URL.test(configuredVideoUrl) ? configuredVideoUrl : "";

  useEffect(() => {
    setVideoError(false);
  }, [videoUrl]);

  return (
    <main
      className="ielp-home-page axiom-home-page axiom-presentation-page"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="ielp-home-shell axiom-home-shell axiom-presentation-shell">
        <header className="axiom-presentation-header">
          <Link
            href="/"
            className="axiom-presentation-back"
            aria-label={copy.backLabel}
          >
            <ChevronLeft
              size={22}
              aria-hidden="true"
              className={lang === "ar" ? "rotate-180" : undefined}
            />
          </Link>
          <span className="axiom-presentation-header-title">{content.pageTitle}</span>
          <span className="axiom-presentation-header-spacer" aria-hidden="true" />
        </header>

        <article className="axiom-presentation-content">
          <section className="axiom-presentation-card" aria-label={content.pageTitle}>
            <h1>{content.pageTitle}</h1>
            <div className="axiom-presentation-copy">
              {content.blocks.map((block) => (
                <PresentationBlock key={block.id} block={block} />
              ))}
            </div>
          </section>
        </article>

        <div className="axiom-presentation-extras">
          <section className="axiom-presentation-video" aria-labelledby="about-video-title">
            <h2 id="about-video-title">{extrasCopy.videoTitle}</h2>
            {videoUrl && !videoError ? (
              <video
                key={videoUrl}
                className="axiom-presentation-video__player"
                autoPlay
                controls
                muted
                playsInline
                preload="metadata"
                poster={homeFeatureImage}
                aria-label={extrasCopy.videoTitle}
                onError={() => setVideoError(true)}
              >
                <source
                  src={videoUrl}
                  type={videoUrl.endsWith(".webm") ? "video/webm" : "video/mp4"}
                />
              </video>
            ) : (
              <div
                className="axiom-presentation-video__empty"
                role={videoError ? "alert" : "status"}
                style={{
                  backgroundImage:
                    `linear-gradient(rgba(5, 12, 23, .68), rgba(5, 12, 23, .78)), url("${homeFeatureImage}")`,
                }}
              >
                <span className="axiom-presentation-video__play" aria-hidden="true">
                  <Play size={19} fill="currentColor" />
                </span>
                <span>{videoError ? extrasCopy.videoError : extrasCopy.videoPending}</span>
              </div>
            )}
          </section>

          <section className="axiom-presentation-partners" aria-labelledby="about-partners-title">
            <h2 id="about-partners-title">{extrasCopy.partnersTitle}</h2>
            <div className="axiom-presentation-partners__grid">
              {PARTNERS.map((partner) => (
                <div
                  className={`axiom-presentation-partners__tile${partner.wide ? " axiom-presentation-partners__tile--wide" : ""}`}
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
