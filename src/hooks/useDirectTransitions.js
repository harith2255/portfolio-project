import { useEffect } from "react";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

/**
 * Drives scroll-linked CSS variables directly on #skills:
 * - #skills: --fp (0..1) as #skills enters from 96% vh -> 42% vh
 */
export function useDirectTransitions() {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const update = () => {
      rafId = null;
      const vh = window.innerHeight || 1;
      const reduced = motionMq.matches || window.innerWidth < 900;

      const skillsEl = document.getElementById("skills");
      if (skillsEl) {
        if (reduced) {
          skillsEl.style.setProperty("--fp", "1");
        } else {
          const top = skillsEl.getBoundingClientRect().top;
          const fp = clamp((vh * 0.96 - top) / (vh * 0.54), 0, 1);
          skillsEl.style.setProperty("--fp", fp.toFixed(4));
        }
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("load", schedule);
    motionMq.addEventListener("change", update);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      motionMq.removeEventListener("change", update);
    };
  }, []);
}
