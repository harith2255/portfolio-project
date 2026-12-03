import { useEffect, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Scroll/resize/load-based one-shot reveal hook using getBoundingClientRect().
 * Avoids IntersectionObserver on clip-path/opacity-0 elements.
 */
export function useScrollReveal(ref, { threshold = 0.9 } = {}) {
  const [revealed, setRevealed] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (revealed) return undefined;
    if (typeof window === "undefined") return undefined;

    if (prefersReducedMotion()) {
      setRevealed(true);
      return undefined;
    }

    let rafId = null;

    const check = () => {
      rafId = null;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * threshold) {
        setRevealed(true);
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("load", schedule);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, [ref, threshold, revealed]);

  return revealed;
}

