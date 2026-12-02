import { useEffect, useRef, useState } from "react";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Manages one-time stage entrance (IntersectionObserver) and scroll-stepped
 * active layer selection (rAF-throttled, only updating React state on change).
 */
export function useLayerStepper({
  pinRef,
  stickRef,
  progressFillRef,
  cardRefs,
  order,
}) {
  const [hasEntered, setHasEntered] = useState(() => prefersReducedMotion());
  const [activeLayer, setActiveLayer] = useState("all");
  const activeLayerRef = useRef("all");

  useEffect(() => {
    if (hasEntered) return undefined;
    const stickEl = stickRef.current;
    if (!stickEl || typeof IntersectionObserver === "undefined") {
      setHasEntered(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEntered(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(stickEl);
    return () => observer.disconnect();
  }, [hasEntered, stickRef]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const setLayerIfChanged = (next) => {
      if (activeLayerRef.current !== next) {
        activeLayerRef.current = next;
        setActiveLayer(next);
      }
    };

    const update = () => {
      rafId = null;

      if (motionMq.matches) {
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = "scaleX(0)";
        }
        setLayerIfChanged("all");
        return;
      }

      if (window.innerWidth < 900) {
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = "scaleX(0)";
        }
        const viewportCenter = window.innerHeight / 2;
        const maxDist = window.innerHeight * 0.28;
        let closestLayer = "all";
        let minDist = Infinity;

        for (const layerId of order) {
          if (layerId === "all") continue;
          const el = cardRefs.current[layerId];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const center = rect.top + rect.height / 2;
          const dist = Math.abs(center - viewportCenter);
          if (dist <= maxDist && dist < minDist) {
            minDist = dist;
            closestLayer = layerId;
          }
        }

        setLayerIfChanged(closestLayer);
        return;
      }

      const pinEl = pinRef.current;
      if (!pinEl) return;

      const pinRect = pinEl.getBoundingClientRect();
      const scrollable = pinRect.height - window.innerHeight;
      const p = scrollable > 0 ? clamp(-pinRect.top / scrollable, 0, 1) : 0;

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const index = Math.min(
        order.length - 1,
        Math.floor(p * order.length)
      );
      setLayerIfChanged(order[index]);
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    motionMq.addEventListener("change", update);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motionMq.removeEventListener("change", update);
    };
  }, [pinRef, progressFillRef, cardRefs, order]);

  return { hasEntered, activeLayer };
}

