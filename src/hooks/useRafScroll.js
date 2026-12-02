import { useEffect, useRef } from "react";

/**
 * Runs a callback throttled via requestAnimationFrame on scroll and resize.
 * Skips attaching scroll/resize listeners when prefers-reduced-motion is active,
 * invoking the callback once so initial/static styles can be applied.
 */
export function useRafScroll(callback) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const run = () => {
      rafId = null;
      callbackRef.current();
    };

    const schedule = () => {
      if (motionMq.matches || rafId !== null) return;
      rafId = window.requestAnimationFrame(run);
    };

    callbackRef.current();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    motionMq.addEventListener("change", run);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motionMq.removeEventListener("change", run);
    };
  }, []);
}

