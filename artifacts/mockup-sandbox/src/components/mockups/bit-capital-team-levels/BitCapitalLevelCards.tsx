import { useState } from "react";
import { ChevronRight } from "lucide-react";
import "./_group.css";
import "./BitCapitalLevelCards.css";

const levels = [
  { level: 1, valid: 0, total: 0, bonus: "USDT 0.00", rate: "12%" },
  { level: 2, valid: 0, total: 0, bonus: "USDT 0.00", rate: "3%" },
  { level: 3, valid: 0, total: 0, bonus: "USDT 0.00", rate: "2%" },
  { level: 4, valid: 0, total: 0, bonus: "USDT 0.00", rate: "2%" },
];

export function BitCapitalLevelCards() {
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  return (
    <main className="bc-level-preview" lang="fr" dir="ltr">
      <p className="bc-level-preview__eyebrow">BIT CAPITAL · PARRAINAGE</p>
      <h1>Niveaux d’invitation</h1>
      <section className="bc-level-list" aria-label="Niveaux d’invitation">
        {levels.map(({ level, valid, total, bonus, rate }) => (
          <button
            type="button"
            key={level}
            className={`bc-level-card${activeLevel === level ? " is-selected" : ""}`}
            onClick={() => setActiveLevel(activeLevel === level ? null : level)}
            aria-label={`Ouvrir les détails du niveau ${level}`}
          >
            <span className="bc-level-card__identity">
              <span className="bc-level-card__title">Niveau {level}</span>
              <span className="bc-level-card__commission">
                Commission {rate} <span aria-hidden="true">·</span> {bonus}
              </span>
            </span>
            <span className="bc-level-card__count">
              <span>Validés / total</span>
              <strong>{valid}/{total}</strong>
            </span>
            <ChevronRight className="bc-level-card__arrow" size={20} strokeWidth={2.2} aria-hidden="true" />
          </button>
        ))}
      </section>
      {activeLevel && (
        <p className="bc-level-preview__hint" role="status">
          Niveau {activeLevel} sélectionné
        </p>
      )}
    </main>
  );
}
