import { useEffect, useRef, useState } from "react";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

function checkCurtainEligible() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const wideEnough = window.matchMedia("(min-width: 901px)").matches;
  const tallEnough = window.matchMedia("(min-height: 701px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return wideEnough && tallEnough && !reduced;
}

/**
 * Computes curtain reveal progress --p directly on contactRef (no React state
 * on scroll) and triggers isLive once when the section enters view.
 */
export function useCurtainProgress({ curtainRef, contactRef }) {
  const [isCurtainMode, setIsCurtainMode] = useState(() =>
    checkCurtainEligible()
  );
  const [isLive, setIsLive] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const liveRef = useRef(isLive);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const widthMq = window.matchMedia("(min-width: 901px)");
    const heightMq = window.matchMedia("(min-height: 701px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let rafId = null;

    const evaluate = () => {
      rafId = null;

      const eligible = widthMq.matches && heightMq.matches && !motionMq.matches;
      setIsCurtainMode(eligible);

      const contactEl = contactRef.current;
      const curtainEl = curtainRef.current;
      if (!contactEl) return;

      if (motionMq.matches) {
        contactEl.style.setProperty("--p", "1");
        if (!liveRef.current) {
          liveRef.current = true;
          setIsLive(true);
        }
        return;
      }

      const vh = window.innerHeight;

      if (eligible && curtainEl) {
        const curtainBottom = curtainEl.getBoundingClientRect().bottom;
        const p = vh > 0 ? clamp((vh - curtainBottom) / vh, 0, 1) : 0;
        contactEl.style.setProperty("--p", p.toFixed(4));

        if (p > 0.3 && !liveRef.current) {
          liveRef.current = true;
          setIsLive(true);
        }
      } else {
        contactEl.style.setProperty("--p", "1");
        const rect = contactEl.getBoundingClientRect();
        if (rect.top < vh * 0.85 && !liveRef.current) {
          liveRef.current = true;
          setIsLive(true);
        }
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    evaluate();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("load", schedule);
    widthMq.addEventListener("change", schedule);
    heightMq.addEventListener("change", schedule);
    motionMq.addEventListener("change", schedule);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      widthMq.removeEventListener("change", schedule);
      heightMq.removeEventListener("change", schedule);
      motionMq.removeEventListener("change", schedule);
    };
  }, [curtainRef, contactRef]);

  return { isCurtainMode, isLive };
}

