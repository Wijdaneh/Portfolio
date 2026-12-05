import { Briefcase, GraduationCap, type LucideIcon } from "lucide-react";
import { useApp } from "@/context/AppContext";

type TimelineItem = {
  type: string;
  date: string;
  title: string;
  org: string;
  description: string;
};

function TimelineColumn({ heading, icon: Icon, items }: { heading: string; icon: LucideIcon; items: TimelineItem[] }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 font-semibold text-xl mb-8" style={{ color: "var(--text-primary)" }}>
        <Icon size={22} style={{ color: "var(--accent)" }} />
        {heading}
      </h3>

      <div className="relative pl-12">
        <div className="timeline-line" />

        {items.map((item, i) => (
          <div key={i} className="relative mb-10 reveal">
            <div
              className="absolute"
              style={{
                left: "-3rem",
                top: 0,
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "var(--surface)",
                border: "3px solid var(--accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
              }}
            >
              <Icon size={14} style={{ color: "var(--accent)" }} />
            </div>

            <div className="card" style={{ marginLeft: "1.5rem" }}>
              <span className="font-mono text-xs mb-1 block" style={{ color: "var(--accent)" }}>
                {item.date}
              </span>
              <h4 className="font-semibold text-base mb-1" style={{ color: "var(--text-primary)" }}>
                {item.title}
              </h4>
              <p className="font-mono text-sm mb-2" style={{ color: "var(--text-secondary)" }}>
                {item.org}
              </p>
              <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Timeline() {
  const { t } = useApp();
  const work = t.timeline.items.filter((item) => item.type !== "education");
  const education = t.timeline.items.filter((item) => item.type === "education");

  return (
    <section id="timeline" className="max-w-6xl mx-auto px-4 sm:px-6 py-20" aria-label={t.timeline.heading}>
      <p className="section-tag mb-2">{t.timeline.tag}</p>
      <h2 className="section-heading mb-10">{t.timeline.heading}</h2>

      {/* Expérience et formation séparées : deux colonnes sur grand écran, l'une sous l'autre sur mobile. */}
      <div className="grid lg:grid-cols-2 gap-12">
        <TimelineColumn heading={t.timeline.workHeading} icon={Briefcase} items={work} />
        <TimelineColumn heading={t.timeline.educationHeading} icon={GraduationCap} items={education} />
      </div>
    </section>
  );
}
