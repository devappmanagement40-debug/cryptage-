import { useState } from "react";
import {
  Award, CalendarDays, ChevronRight, CircleUserRound, Copy, Headset, House,
  Languages, Menu, MessageSquare, Network, Send, Share2, ShoppingBag,
  UsersRound, X as CloseIcon,
} from "lucide-react";
import "./Reference.css";

const referralLink = "https://bitcapital.test/#/r?invite_code=BC77606";

const socialItems = [
  { id: "x", label: "X" },
  { id: "facebook", label: "Facebook" },
  { id: "telegram", label: "Telegram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "native", label: "Partager" },
];

const destinations: Record<string, string> = {
  x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent("Partagez votre lien et gagnez")}`,
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`,
  telegram: `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent("Partagez votre lien et gagnez")}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`,
  whatsapp: `https://wa.me/?text=${encodeURIComponent(`Partagez votre lien et gagnez ${referralLink}`)}`,
};

const levels = [
  { number: 1 },
  { number: 2 },
  { number: 3 },
  { number: 4 },
];

function SocialMark({ id }: { id: string }) {
  if (id === "x") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.4L5.6 22H2.4l7.3-8.4L1.9 2h6.5l4.4 6.9L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z"/></svg>;
  if (id === "facebook") return <span className="bc-social-letter">f</span>;
  if (id === "telegram") return <Send aria-hidden="true" />;
  if (id === "linkedin") return <span className="bc-social-in">in</span>;
  if (id === "whatsapp") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a9.7 9.7 0 0 0-8.3 14.7L2.4 22l5.5-1.4A9.8 9.8 0 1 0 12 2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3.2.8.9-3.1-.2-.3A8 8 0 1 1 12 19.7Zm4.4-6c-.2-.1-1.4-.7-1.6-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.8.9-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-1.9-1.2 7 7 0 0 1-1.3-1.6c-.1-.2 0-.3.1-.5l.4-.4.2-.4c.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.3c.1.2 1.6 2.5 3.9 3.4 1.9.8 2.3.6 2.7.6.4-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.3-.2-.5-.3Z"/></svg>;
  if (id === "instagram") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.8" r="1.2" fill="currentColor"/></svg>;
  if (id === "tiktok") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.2 1.6 3.5 3.7 3.7v3.2a8 8 0 0 1-3.7-1.1v6.7a6.4 6.4 0 1 1-6.4-6.4c.4 0 .8 0 1.2.1v3.4a3 3 0 1 0 1.9 2.8V3h3.3Z"/></svg>;
  return <Share2 aria-hidden="true" />;
}

export function Reference() {
  const [selectedDate, setSelectedDate] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [activePath, setActivePath] = useState("/team");

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const temporary = document.createElement("textarea");
      temporary.value = value;
      document.body.appendChild(temporary);
      temporary.select();
      document.execCommand("copy");
      temporary.remove();
    }
    notify(label);
  }

  async function share(id: string) {
    if (destinations[id]) {
      window.open(destinations[id], "_blank", "noopener,noreferrer");
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: "BIT CAPITAL", text: "Partagez votre lien et gagnez", url: referralLink });
      } catch { /* dismissed */ }
      return;
    }
    await copy(referralLink, "Lien copié");
  }

  function navigate(path: string) {
    setActivePath(path);
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
    setDrawerOpen(false);
  }

  const dateLabel = selectedDate
    ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${selectedDate}T12:00:00`))
    : "Choisissez une date";

  return (
    <main className="bc-team" aria-label="Page Mon équipe BIT CAPITAL">
      <div className="bc-team__shell">
        <header className="bc-team__header">
          <button className="bc-team__menu" type="button" aria-label="Ouvrir le menu" onClick={() => setDrawerOpen(true)}><Menu size={22} /></button>
          <span className="bc-team__brand"><img src="/__mockup/images/bit-capital-icon.png" alt="" /><strong>BIT CAPITAL</strong></span>
          <span className="bc-team__header-spacer" />
          <button className="bc-team__locale" type="button" onClick={() => notify("Langue : Français")}><Languages size={17} /> Français</button>
          <button className="bc-team__support-top" type="button" aria-label="Support en direct" onClick={() => notify("Le support en direct est disponible")}><MessageSquare size={18} fill="currentColor" /></button>
        </header>

        <div className="bc-team__content">
          <section className="bc-team__invite" aria-label="Invitation et partage">
            <div className="bc-team__link-line">
              <button type="button" className="bc-team__link" onClick={() => void copy(referralLink, "Lien copié")}>
                <span>https://bitcapital.test/#/r?<br />invite_code=BC77606</span>
              </button>
              <button className="bc-team__copy" type="button" aria-label="Copier le lien d’invitation" onClick={() => void copy(referralLink, "Lien copié")}><Copy size={17} /></button>
            </div>
            <p className="bc-team__share-label">Partager</p>
            <div className="bc-team__socials" aria-label="Partager votre invitation">
              {socialItems.map((item) => <button className="bc-team__social" key={item.id} type="button" aria-label={`Partager sur ${item.label}`} onClick={() => void share(item.id)}><SocialMark id={item.id} /></button>)}
            </div>
          </section>

          <div className="bc-team__date-row">
            <label className="bc-team__date">
              <CalendarDays size={21} aria-hidden="true" />
              <span className="bc-team__date-copy"><span>{dateLabel}</span>{selectedDate && <small>Période de sélection</small>}</span>
              <input aria-label="Choisissez une date" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
            </label>
            {selectedDate && <button className="bc-team__clear-date" type="button" aria-label="Effacer la date" onClick={() => setSelectedDate("")}>×</button>}
          </div>

          <section className="bc-team__stats" aria-label="Détails de la commission">
            <h1 className="bc-team__stats-heading">Détails de la commission ≫</h1>
            <div className="bc-team__metrics">
              <button className="bc-team__metric" type="button" onClick={() => navigate("/members")}>
                <span className="bc-team__metric-label">Taille de l’équipe</span><strong className="bc-team__metric-value">0</strong>
              </button>
              <article className="bc-team__metric">
                <span className="bc-team__metric-label">Commissions de référence</span><strong className="bc-team__metric-value bc-team__metric-value--money">USDT 0</strong>
              </article>
              <article className="bc-team__metric">
                <span className="bc-team__metric-label">Dépôts d’équipe</span><strong className="bc-team__metric-value bc-team__metric-value--money">USDT 0</strong>
              </article>
              <article className="bc-team__metric">
                <span className="bc-team__metric-label">Retraits d’équipe</span><strong className="bc-team__metric-value bc-team__metric-value--money">USDT 0</strong>
              </article>
            </div>
          </section>

          <section className="bc-team__levels" aria-label="Niveaux de l’équipe">
            {levels.map(({ number }) => (
              <button className="bc-team__level" key={number} type="button" aria-label={`Détails du niveau ${number}`} onClick={() => setSelectedLevel(number)}>
                <strong className="bc-team__level-title">LEV {number}</strong>
                <span className="bc-team__level-count"><span>Valide/Compter</span><strong>0/0</strong></span>
                <ChevronRight className="bc-team__level-chevron" size={18} />
              </button>
            ))}
          </section>
        </div>
      </div>

       <button className="bc-team__support-fab" type="button" aria-label="Contacter le support en direct" onClick={() => notify("Le support en direct est disponible")}><img src="/__mockup/images/bit-capital-icon.png" alt="" /></button>

      <nav className="bc-team__bottom" aria-label="Navigation principale">
        {[
          { label: "Accueil", path: "/", Icon: House },
          { label: "Niveaux", path: "/team-details", Icon: Award },
          { label: "Investir", path: "/invest", Icon: ShoppingBag },
          { label: "Mon équipe", path: "/team", Icon: UsersRound },
          { label: "Mon compte", path: "/account", Icon: CircleUserRound },
        ].map(({ label, path, Icon }) => (
          <button className="bc-team__nav-item" type="button" key={path} aria-current={activePath === path ? "page" : undefined} onClick={() => navigate(path)}>
            <Icon aria-hidden="true" /><span>{label}</span>
          </button>
        ))}
      </nav>

      {drawerOpen && (
        <div className="bc-team__scrim" onClick={() => setDrawerOpen(false)}>
          <aside className="bc-team__drawer" aria-label="Menu principal" onClick={(event) => event.stopPropagation()}>
            <div className="bc-team__drawer-head"><span><img src="/__mockup/images/bit-capital-icon.png" alt="" /><strong>BIT CAPITAL</strong></span><button type="button" aria-label="Fermer le menu" onClick={() => setDrawerOpen(false)}><CloseIcon size={21} /></button></div>
            {[
              { label: "Accueil", path: "/", Icon: House },
              { label: "Investir", path: "/invest", Icon: ShoppingBag },
              { label: "Mon équipe", path: "/team", Icon: Network },
              { label: "Mon compte", path: "/account", Icon: CircleUserRound },
            ].map(({ label, path, Icon }) => <button key={path} className={`bc-team__drawer-link${activePath === path ? " bc-team__drawer-link--active" : ""}`} type="button" onClick={() => navigate(path)}><Icon size={18} />{label}<ChevronRight size={17} /></button>)}
            <button className="bc-team__drawer-link bc-team__drawer-support" type="button" onClick={() => { setDrawerOpen(false); notify("Le support en direct est disponible"); }}><Headset size={18} />Service client<ChevronRight size={17} /></button>
          </aside>
        </div>
      )}

      {selectedLevel !== null && (
        <div className="bc-team__dialog-wrap" onClick={() => setSelectedLevel(null)}>
          <section className="bc-team__dialog" role="dialog" aria-modal="true" aria-labelledby="level-dialog-title" onClick={(event) => event.stopPropagation()}>
            <div className="bc-team__dialog-head"><h2 id="level-dialog-title">Niveau {selectedLevel}</h2><button type="button" aria-label="Fermer les détails" onClick={() => setSelectedLevel(null)}><CloseIcon size={20} /></button></div>
            <p>Résumé de votre équipe à ce niveau.</p>
            <div className="bc-team__dialog-row"><span>Membres valides / total</span><strong>0 / 0</strong></div>
            <div className="bc-team__dialog-row"><span>Commission de référence</span><strong>USDT 0</strong></div>
          </section>
        </div>
      )}
      {toast && <div className="bc-team__toast" role="status">{toast}</div>}
    </main>
  );
}
