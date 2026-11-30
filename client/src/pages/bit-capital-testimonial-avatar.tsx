const skinTones = ["#f2c7a5", "#dca47d", "#c88964", "#aa6d4f", "#89563f", "#68402f", "#f0c9b0", "#bd8064", "#754936", "#e3b18d"];
const hairColors = ["#202b3b", "#35261f", "#5a3828", "#171717", "#754b35", "#9b6742", "#3a3030"];
const backgrounds = ["#dcecff", "#e5f3f1", "#f5e8dc", "#e5e8fb", "#eaf1df", "#f7e2e5", "#e1eef4", "#f4edda"];
const clothingColors = ["#123f75", "#087e8b", "#1a5d9b", "#d97732", "#31516f", "#17836e", "#304a86", "#9b5b50", "#18334f", "#4594a4"];

type BitCapitalTestimonialAvatarProps = {
  variant: number;
};

export function BitCapitalTestimonialAvatar({ variant }: BitCapitalTestimonialAvatarProps) {
  const style = variant % 5;
  const skin = skinTones[(variant * 3 + Math.floor(variant / 4)) % skinTones.length];
  const hair = hairColors[(variant * 2 + Math.floor(variant / 3)) % hairColors.length];
  const background = backgrounds[(variant * 3 + Math.floor(variant / 2)) % backgrounds.length];
  const clothing = clothingColors[(variant * 7 + Math.floor(variant / 5)) % clothingColors.length];

  return (
    <span className="bit-capital-testimonial__avatar" aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        <circle cx="32" cy="32" r="32" fill={background} />
        <path d="M5 66c1.8-13.1 11.7-21 27-21s25.2 7.9 27 21" fill={clothing} />
        <path d="M25 42h14v12c-3.6 4-10.4 4-14 0z" fill={skin} />
        {style === 1 && <path d="M13 34c-2-13 1-25 12-29 10-4 22 1 26 11 3 8 2 22-2 31l-8 5-1-15H24l-2 16-7-5z" fill={hair} />}
        {style === 3 && <path d="M14 29c-1-13 4-23 15-25 12-2 22 6 22 19l-3 18-7 6-1-19-18 1-1 18-6-5z" fill={hair} />}
        {style === 4 && <path d="M14 31c0-14 7-24 18-24 12 0 19 10 18 24-4-4-7-8-8-13-5 7-15 10-28 10z" fill={hair} />}
        <ellipse cx="32" cy="29" rx="15" ry="18" fill={skin} />
        {style === 0 && <path d="M17 26c0-12 5-20 15-20 10 0 16 8 15 19-5-1-9-5-11-10-5 6-11 9-19 11z" fill={hair} />}
        {style === 1 && <path d="M17 29c-1-12 4-20 15-20s17 8 15 20c-4-2-7-5-9-10-5 5-12 8-21 10z" fill={hair} />}
        {style === 2 && (
          <g fill={hair}>
            <circle cx="19" cy="17" r="7" /><circle cx="27" cy="10" r="8" />
            <circle cx="37" cy="9" r="8" /><circle cx="46" cy="16" r="7" />
            <path d="M17 20c0-9 6-14 15-14s15 5 15 14l-5 3c-5-4-16-5-24 0z" />
          </g>
        )}
        {style === 3 && <path d="M17 27c-2-13 4-21 15-21 11 0 17 8 15 21-4-2-7-6-9-11-5 5-11 8-21 11z" fill={hair} />}
        {style === 4 && <path d="M17 24c2-11 7-16 15-16s14 6 15 16c-5-2-8-5-10-9-5 6-12 9-20 9z" fill={hair} />}
        <path d="M26 30h.5m11 0h.5" stroke="#273444" strokeWidth="2.4" strokeLinecap="round" />
        {variant % 6 === 2 && (
          <g fill="none" stroke="#263d58" strokeWidth="1.6">
            <circle cx="26" cy="30" r="4.3" /><circle cx="38" cy="30" r="4.3" /><path d="M30.3 30h3.4" />
          </g>
        )}
        <path d="M29 37c1.8 1.4 4.2 1.4 6 0" fill="none" stroke="#8c4e43" strokeWidth="1.7" strokeLinecap="round" />
        {style === 2 && <path d="M17 29c-1 8 0 13 3 16" fill="none" stroke={hair} strokeWidth="5" strokeLinecap="round" />}
      </svg>
    </span>
  );
}
