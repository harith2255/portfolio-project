import { useEffect, useRef, useState } from "react";
import { EDUCATION_CONFIG } from "../data/educationData";
import { useScrollReveal } from "../hooks/useScrollReveal";
import EducationCard from "./EducationCard";
import NextStage from "./NextStage";
import Odometer from "./Odometer";
import StageTracker from "./StageTracker";
import StatTile from "./StatTile";
import "../styles/education.css";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const Education = () => {
  const sectionRef = useRef(null);
  const statsRef = useRef(null);
  const cardRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hasSectionEntered, setHasSectionEntered] = useState(() =>
    prefersReducedMotion()
  );

  const activeIndexRef = useRef(0);
  const enteredRef = useRef(prefersReducedMotion());

  const statsRevealed = useScrollReveal(statsRef, { threshold: 0.92 });
  const { header, stats, trackerLabels, cards, nextStage } = EDUCATION_CONFIG;

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let rafId = null;

    const evaluate = () => {
      rafId = null;
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;

      const secRect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const inView = secRect.top < vh * 0.7 && secRect.bottom > 0;

      if (!inView) return;

      if (!enteredRef.current) {
        enteredRef.current = true;
        setHasSectionEntered(true);
      }

      const viewportCenter = vh / 2;
      let closestIdx = activeIndexRef.current;
      let minDist = Infinity;

      cardRefs.current.forEach((cardEl, idx) => {
        if (!cardEl) return;
        const rect = cardEl.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - viewportCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      if (closestIdx !== activeIndexRef.current) {
        activeIndexRef.current = closestIdx;
        setActiveIndex(closestIdx);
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

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, []);

  const activeCard = cards[activeIndex] || cards[0];
  const displayYear = hasSectionEntered ? activeCard.year : 0;

  return (
    <section
      id="education"
      ref={sectionRef}
      className="education-section"
      aria-labelledby="education-heading"
    >
      <div className="education-container">
        {/* 1) Header */}
        <header className="education-header">
          <div className="education-header-left">
            <h2 id="education-heading" className="education-title">
              {header.title}
            </h2>
            <p className="education-subtitle">{header.subtitle}</p>
          </div>
          <p className="education-intro">{header.description}</p>
        </header>

        {/* 2) Stats Row */}
        <div ref={statsRef} className="edu-stats-grid">
          {stats.map((stat, idx) => (
            <StatTile
              key={stat.id}
              stat={stat}
              index={idx}
              isRevealed={statsRevealed}
            />
          ))}
        </div>

        {/* 3) Main Grid: Sticky Side Panel + Cards */}
        <div className="edu-main-grid">
          <aside className="edu-side-panel" aria-hidden="true">
            <Odometer year={displayYear} />
            <p className="edu-side-inst">{activeCard.shortLabel}</p>
            <StageTracker labels={trackerLabels} activeIndex={activeIndex} />
          </aside>

          <div className="edu-cards-col">
            {cards.map((card, idx) => (
              <EducationCard
                key={card.id}
                card={card}
                isActive={idx === activeIndex}
                setCardRef={(el) => {
                  cardRefs.current[idx] = el;
                }}
              />
            ))}
          </div>
        </div>

        {/* 4) Next-Stage Link */}
        <NextStage data={nextStage} />
      </div>
    </section>
  );
};

export default Education;
