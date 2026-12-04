import { useState } from "react";
import "./_group.css";
import "./Current.css";

const levels = [
  { level: 1, count: 0, valid: 0, bonus: "USDT 0.00", rate: "12%" },
  { level: 2, count: 0, valid: 0, bonus: "USDT 0.00", rate: "3%" },
  { level: 3, count: 0, valid: 0, bonus: "USDT 0.00", rate: "2%" },
  { level: 4, count: 0, valid: 0, bonus: "USDT 0.00", rate: "2%" },
];

function LevelBadge() {
  return (
    <svg width="27" height="27" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 1 20.2 6l6.4-1.4.7 6.7L32 16l-4.7 4.7-.7 6.7-6.4-1.4L16 31l-4.2-5-6.4 1.4-.7-6.7L0 16l4.7-4.7.7-6.7L11.8 6 16 1Z" fill="#17202D" />
      <circle cx="16" cy="16" r="9" fill="#F7F8FC" />
      <path d="m18.2 8.8-7.1 8.6h4.5l-1.6 6.1 8.1-9.1h-4.7l.8-5.6Z" fill="#004A99" />
      <path d="M8.1 25.5 6 30l6.8-1.2M23.9 25.5 26 30l-6.8-1.2" fill="#17202D" />
    </svg>
  );
}

export default function Current() {
  const [notice, setNotice] = useState("");
  return (
    <main className="ielp-team-page ielp-team-extract" lang="fr">
      <p className="ielp-team-extract__heading">Niveaux d’invitation</p>
      <section className="ielp-team-levels" aria-label="Taille de l’équipe">
        {levels.map(({ level, count, valid, bonus, rate }) => (
          <article className="ielp-team-level-card" key={level}>
            <header className="ielp-team-level-header">
              <div className="ielp-team-level-heading">
                <LevelBadge />
                <h2>Niveau {level}</h2>
              </div>
              <button type="button" onClick={() => setNotice(`Détails du niveau ${level}`)}>
                Détails<span aria-hidden="true">›</span>
              </button>
            </header>
            <div className="ielp-team-level-body">
              <div className="ielp-team-level-metric">
                <strong>{valid}/{count}</strong>
                <span>Inscrits / validés</span>
              </div>
              <div className="ielp-team-level-metric ielp-team-level-metric--revenue">
                <strong>{bonus}</strong>
                <span>Revenu total</span>
              </div>
              <div className="ielp-team-level-rate">
                <strong>{rate}</strong>
                <span>Pourcentage de commission</span>
              </div>
            </div>
          </article>
        ))}
      </section>
      {notice && <div className="ielp-team-extract__notice" role="status">{notice}</div>}
    </main>
  );
}
