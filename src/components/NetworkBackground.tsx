import { useEffect, useRef } from "react";

// Fond animé : un réseau de points qui dérivent lentement et se relient quand ils sont proches.
// - Léger : un seul <canvas>, nombre de points proportionnel à la surface (plafonné).
// - Discret : opacité faible, couleur reprise de --accent (suit le thème clair / sombre).
// - Poli : image fixe si « réduire les animations », pause quand l'onglet est caché.

type Dot = { x: number; y: number; vx: number; vy: number };

const LINK_DISTANCE = 140; // px : au-delà, pas de ligne
const MOUSE_DISTANCE = 180; // px : rayon d'attraction de la souris
const DENSITY = 1 / 16000; // points par px² (≈ 65 sur un écran 1280×800)
const MAX_DOTS = 90;

function readAccent(): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  const hex = raw.replace("#", "");
  if (hex.length === 6) {
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  return [0, 217, 255];
}

export default function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    const dots: Dot[] = [];
    let rgb = readAccent();
    let frame = 0;
    let running = false;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.min(MAX_DOTS, Math.round(width * height * DENSITY));
      while (dots.length < target) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
        });
      }
      dots.length = target;
      if (reduced) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const [r, g, b] = rgb;

      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];

        // Lignes vers les points voisins (chaque paire une seule fois)
        for (let j = i + 1; j < dots.length; j++) {
          const c = dots[j];
          const dx = a.x - c.x;
          const dy = a.y - c.y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(${r},${g},${b},${(1 - dist / LINK_DISTANCE) * 0.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(c.x, c.y);
            ctx.stroke();
          }
        }

        // Ligne vers le curseur
        const mdist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (mdist < MOUSE_DISTANCE) {
          ctx.strokeStyle = `rgba(${r},${g},${b},${(1 - mdist / MOUSE_DISTANCE) * 0.7})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(${r},${g},${b},0.9)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = () => {
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        // Rebond doux sur les bords
        if (d.x < 0 || d.x > width) d.vx *= -1;
        if (d.y < 0 || d.y > height) d.vy *= -1;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (reduced || running) return;
      running = true;
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    // Le thème (clair / sombre) change l'attribut data-theme : on relit la couleur d'accent.
    const themeObserver = new MutationObserver(() => {
      rgb = readAccent();
      if (reduced) draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseout", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="network-bg" aria-hidden="true" />;
}
