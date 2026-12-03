import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SKILLS_CONFIG } from "../data/skillsData";
import { marqueeController } from "../utils/marqueeRegistry";
import TechChip from "./TechChip";

const MarqueeRow = ({ items, reverse = false, rowIndex }) => {
  const rowRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const repeated = [...items, ...items, ...items, ...items];

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const trackEl = trackRef.current;
    const rowEl = rowRef.current;
    if (!trackEl || !rowEl) return undefined;

    const setup = () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }

      if (motionMq.matches) {
        gsap.set(trackEl, { clearProps: "xPercent" });
        marqueeController.tweens[rowIndex] = null;
        return;
      }

      const tween = gsap.fromTo(
        trackEl,
        { xPercent: reverse ? -50 : 0 },
        {
          xPercent: reverse ? 0 : -50,
          duration: reverse ? 52 : 44,
          ease: "none",
          repeat: -1,
        }
      );

      tweenRef.current = tween;
      marqueeController.tweens[rowIndex] = tween;
      marqueeController.rows[rowIndex] = rowEl;
    };

    setup();
    motionMq.addEventListener("change", setup);

    return () => {
      motionMq.removeEventListener("change", setup);
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }
      marqueeController.tweens[rowIndex] = null;
      marqueeController.rows[rowIndex] = null;
    };
  }, [reverse, rowIndex]);

  const handleMouseEnter = () => {
    if (tweenRef.current) tweenRef.current.pause();
  };

  const handleMouseLeave = () => {
    if (tweenRef.current) tweenRef.current.resume();
  };

  return (
    <div
      ref={rowRef}
      className="marquee-row"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={trackRef} className="marquee-track">
        {repeated.map((chip, idx) => (
          <TechChip key={`${chip.name}-${idx}`} chip={chip} size="lg" />
        ))}
      </div>
    </div>
  );
};

const TechMarquee = () => {
  const { row1, row2 } = SKILLS_CONFIG.marquee;

  return (
    <div className="skills-marquee" aria-hidden="true">
      <MarqueeRow items={row1} rowIndex={0} />
      <MarqueeRow items={row2} reverse rowIndex={1} />
    </div>
  );
};

export default TechMarquee;
