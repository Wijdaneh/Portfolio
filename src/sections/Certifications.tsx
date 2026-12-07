import { Award, ExternalLink } from "lucide-react";
import { useApp } from "@/context/AppContext";

// Délai entre l'apparition de deux cartes voisines (ms). Il repart de zéro à chaque ligne de la grille :
// les lignes du bas n'apparaissent de toute façon qu'au défilement, donc le décalage reste lisible.
const STAGGER_MS = 80;
const COLUMNS = 3;

export default function Certifications() {
  const { t } = useApp();

  // Section masquée tant qu'aucune certification n'est renseignée dans translations.ts
  if (t.certifications.list.length === 0) return null;

  return (
    <section id="certifications" className="max-w-6xl mx-auto px-4 sm:px-6 py-20" aria-label={t.certifications.heading}>
      <p className="section-tag mb-2">{t.certifications.tag}</p>
      <h2 className="section-heading mb-10">{t.certifications.heading}</h2>

      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 list-none p-0 m-0">
        {t.certifications.list.map((cert, i) => (
          <li
            key={cert.name}
            className="card reveal flex flex-col gap-3"
            data-reveal-delay={(i % COLUMNS) * STAGGER_MS}
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg flex-shrink-0" style={{ background: "rgba(0,217,255,0.08)" }}>
                <Award size={26} style={{ color: "var(--accent)" }} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-base mb-1" style={{ color: "var(--text-primary)" }}>
                  {cert.name}
                </h3>
                <p className="font-mono text-xs" style={{ color: "var(--text-secondary)" }}>
                  {cert.org}
                  {cert.year ? ` — ${cert.year}` : ""}
                </p>
              </div>
            </div>

            {cert.detail && (
              <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {cert.detail}
              </p>
            )}

            {cert.file && (
              <a
                className="cert-link mt-auto self-start"
                href={cert.file}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.certifications.viewCert} — ${cert.name}`}
              >
                {t.certifications.viewCert}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
