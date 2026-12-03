import { useEffect } from "react";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

/**
 * Drives scroll-linked CSS variables directly on real sections and zero-gap overlays:
 * - #zoom-exp-overlay: --zp (0..1) as #experience enters from 98% vh -> 15% vh
 * - #projects: --bp (0..1) as #projects enters from 98% vh -> 22% vh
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

      const expEl = document.getElementById("experience");
      const zoomEl = document.getElementById("zoom-exp-overlay");
      if (expEl && zoomEl) {
        if (reduced) {
          zoomEl.style.setProperty("--zp", "1");
          expEl.style.setProperty("--ep", "1");
        } else {
          const top = expEl.getBoundingClientRect().top;
          const zp = clamp((vh * 0.98 - top) / (vh * 0.83), 0, 1);
          zoomEl.style.setProperty("--zp", zp.toFixed(4));
          expEl.style.setProperty("--ep", zp.toFixed(4));
        }
      }

      const projEl = document.getElementById("projects");
      if (projEl) {
        if (reduced) {
          projEl.style.setProperty("--bp", "1");
        } else {
          const top = projEl.getBoundingClientRect().top;
          const bp = clamp((vh * 0.98 - top) / (vh * 0.76), 0, 1);
          projEl.style.setProperty("--bp", bp.toFixed(4));
        }
      }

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

