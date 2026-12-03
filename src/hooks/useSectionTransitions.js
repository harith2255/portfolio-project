import { useEffect } from "react";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const ENTER_SECTIONS = ["experience", "projects", "skills", "education"];

/**
 * Drives --hero-exit (0..1) on #home and --enter (0..1) on each following section
 * via a single rAF-throttled scroll/resize/load listener with zero React state updates.
 */
export function useSectionTransitions() {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const update = () => {
      rafId = null;
      const vh = window.innerHeight || 1;
      const reduced = motionMq.matches;
      const isNarrow = window.innerWidth < 900;

      const heroEl = document.getElementById("home");
      const expEl = document.getElementById("experience");
      if (heroEl) {
        if (reduced || isNarrow || !expEl) {
          heroEl.style.setProperty("--hero-exit", "0");
        } else {
          const expRect = expEl.getBoundingClientRect();
          const exitRaw = (vh - expRect.top) / vh;
          heroEl.style.setProperty(
            "--hero-exit",
            clamp(exitRaw, 0, 1).toFixed(4)
          );
        }
      }

      ENTER_SECTIONS.forEach((id) => {
        const sec = document.getElementById(id);
        if (!sec) return;
        if (reduced) {
          sec.style.setProperty("--enter", "1");
          return;
        }
        const rect = sec.getBoundingClientRect();
        const enter = clamp((vh * 0.96 - rect.top) / (vh * 0.55), 0, 1);
        sec.style.setProperty("--enter", enter.toFixed(4));
      });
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
