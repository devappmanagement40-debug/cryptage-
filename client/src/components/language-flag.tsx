import flagChina from "@/pages/bit-capital-country-flags/cn.svg";
import flagGermany from "@/pages/bit-capital-country-flags/de.svg";
import flagSpain from "@/pages/bit-capital-country-flags/es.svg";
import flagFrance from "@/pages/bit-capital-country-flags/fr.svg";
import flagUnitedKingdom from "@/pages/bit-capital-country-flags/gb.svg";
import flagPortugal from "@/pages/bit-capital-country-flags/pt.svg";
import flagSaudiArabia from "@/pages/bit-capital-country-flags/sa.svg";
import flagTanzania from "@/pages/bit-capital-country-flags/tz.svg";

const languageFlags: Record<string, string> = {
  cn: flagChina,
  de: flagGermany,
  es: flagSpain,
  fr: flagFrance,
  gb: flagUnitedKingdom,
  pt: flagPortugal,
  sa: flagSaudiArabia,
  tz: flagTanzania,
};

interface LanguageFlagProps {
  countryCode: string;
  className?: string;
}

export function LanguageFlag({ countryCode, className = "" }: LanguageFlagProps) {
  const source = languageFlags[countryCode.toLowerCase()];
  if (!source) return null;

  return (
    <img
      className={className}
      src={source}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
