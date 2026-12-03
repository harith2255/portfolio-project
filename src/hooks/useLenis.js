import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Initializes Lenis smooth scrolling synced to GSAP's ticker and ScrollTrigger.
 * Disabled (native scroll) when prefers-reduced-motion is reduce.
 */
export function useLenis() {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis = null;
    let onTick = null;

    const teardown = () => {
      if (onTick) {
        gsap.ticker.remove(onTick);
        onTick = null;
      }
      if (lenis) {
        if (window.__lenis === lenis) {
          delete window.__lenis;
        }
        lenis.destroy();
        lenis = null;
      }
    };

    const setup = () => {
      teardown();
      if (motionMq.matches) return;

      lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
      });
      window.__lenis = lenis;

      lenis.on("scroll", ScrollTrigger.update);
      onTick = (time) => {
        if (lenis) lenis.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    };

    setup();
    motionMq.addEventListener("change", setup);

    return () => {
      motionMq.removeEventListener("change", setup);
      teardown();
    };
  }, []);
}

