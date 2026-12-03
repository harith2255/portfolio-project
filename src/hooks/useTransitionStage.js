import { useEffect } from "react";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

/**
 * Drives a --p (0..1) CSS variable on targetRef based on pinRef's scroll progress.
 * Zero React state updates on scroll; respects prefers-reduced-motion and <900px.
 */
export function useTransitionStage(pinRef, targetRef, { mode = "pin" } = {}) {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const update = () => {
      rafId = null;
      const pinEl = pinRef.current;
      const targetEl = targetRef.current || pinEl;
      if (!pinEl || !targetEl) return;

      if (motionMq.matches || window.innerWidth < 900) {
        targetEl.style.setProperty("--p", "1");
        return;
      }

      const rect = pinEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      if (mode === "pin") {
        const scrollable = rect.height - vh;
        const p = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 1;
        targetEl.style.setProperty("--p", p.toFixed(4));
      } else {
        // Reveal mode as element crosses from bottom (95% vh) to center (30% vh)
        const p = clamp((vh * 0.95 - rect.top) / (vh * 0.65), 0, 1);
        targetEl.style.setProperty("--p", p.toFixed(4));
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
  }, [pinRef, targetRef, mode]);
}

