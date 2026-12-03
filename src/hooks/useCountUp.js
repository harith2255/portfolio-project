import { useEffect, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Animates a number from 0 to target over duration ms with ease-out cubic.
 */
export function useCountUp(target, shouldStart, duration = 1400) {
  const [value, setValue] = useState(() =>
    prefersReducedMotion() ? target : 0
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return undefined;
    }

    if (!shouldStart) {
      setValue(0);
      return undefined;
    }

    let rafId = null;
    let startTime = null;

    const step = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [target, shouldStart, duration]);

  return value;
}

