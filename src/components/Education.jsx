import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "framer-motion";
import { EDUCATION_HEADER, EDUCATION_STAGES } from "../data/educationData";
import { useRafScroll } from "../hooks/useRafScroll";
import "../styles/education.css";

const EASE = [0.22, 1, 0.36, 1];
const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const Education = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const activeIndexRef = useRef(0);
  const pinRef = useRef(null);
  const railFillRef = useRef(null);
  const panelRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const totalStages = EDUCATION_STAGES.length;
  const activeStage = EDUCATION_STAGES[activeIndex];

  const applyStageIndex = useCallback((nextIdx) => {
    if (nextIdx === activeIndexRef.current) return;
    setDirection(nextIdx > activeIndexRef.current ? 1 : -1);
    activeIndexRef.current = nextIdx;
    setActiveIndex(nextIdx);
  }, []);

  const updateOnScroll = useCallback(() => {
    const pinEl = pinRef.current;
    const railEl = railFillRef.current;
    if (!pinEl) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || window.innerWidth <= 820) {
      if (railEl) {
        const ratio = (activeIndexRef.current + 1) / totalStages;
        railEl.style.transform = `scaleY(${ratio.toFixed(4)})`;
      }
      return;
    }

    const pinRect = pinEl.getBoundingClientRect();
    const scrollable = pinRect.height - window.innerHeight;
    const p = scrollable > 0 ? clamp(-pinRect.top / scrollable, 0, 1) : 0;

    if (railEl) {
      const railProgress = 0.12 + p * 0.88;
      railEl.style.transform = `scaleY(${railProgress.toFixed(4)})`;
    }

    const nextIdx = Math.min(totalStages - 1, Math.floor(p * totalStages));
    applyStageIndex(nextIdx);
  }, [applyStageIndex, totalStages]);

  useRafScroll(updateOnScroll);

  const selectStage = useCallback(
    (nextIndex) => {
      const clamped = (nextIndex + totalStages) % totalStages;
      applyStageIndex(clamped);

      const pinEl = pinRef.current;
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (pinEl && window.innerWidth > 820 && !reduced) {
        const pinTop = window.scrollY + pinEl.getBoundingClientRect().top;
        const scrollable = pinEl.offsetHeight - window.innerHeight;
        if (scrollable > 0) {
          const stageMidP = (clamped + 0.35) / totalStages;
          const targetY = pinTop + clamp(stageMidP, 0, 0.98) * scrollable;
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
      } else if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${(
          (clamped + 1) /
          totalStages
        ).toFixed(4)})`;
      }
    },
    [applyStageIndex, totalStages]
  );

  const handleKeyDown = useCallback(
    (event, idx) => {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        selectStage(idx + 1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        selectStage(idx - 1);
      }
    },
    [selectStage]
  );

  const handlePointerMove = useCallback((event) => {
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--ex", `${event.clientX - rect.left}px`);
    el.style.setProperty("--ey", `${event.clientY - rect.top}px`);
  }, []);

  return (
    <section
      id="education"
      className="education-section"
      aria-labelledby="education-heading"
    >
      <div className="section-blueprint" aria-hidden="true" />
      <div
        className="ambient-orb edu-stage-aura"
        style={{ background: activeStage.auraColor }}
        aria-hidden="true"
      />
      <div className="education-container">
        <div ref={pinRef} className="edu-pin">
          <div className="edu-stick">
            {/* Minimal Header */}
            <Motion.header
              className="education-header"
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <h2 id="education-heading" className="education-title">
                {EDUCATION_HEADER.title}
              </h2>
              <p className="education-subtitle">{EDUCATION_HEADER.subtitle}</p>
            </Motion.header>

            {/* Clean Two-Column Layout */}
            <div className="education-layout">
              {/* Left Column: Year + Institution + Minimal Timeline Stepper */}
              <div className="education-left">
                <div className="edu-year-block">
                  <AnimatePresence mode="wait" custom={direction}>
                    <Motion.div
                      key={activeStage.id + "-year"}
                      className="edu-year-big"
                      custom={direction}
                      initial={
                        prefersReduced
                          ? false
                          : { opacity: 0, y: direction > 0 ? 14 : -14 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReduced
                          ? undefined
                          : { opacity: 0, y: direction > 0 ? -14 : 14 }
                      }
                      transition={{ duration: 0.25, ease: EASE }}
                    >
                      {activeStage.year}
                    </Motion.div>
                  </AnimatePresence>

                  <AnimatePresence mode="wait">
                    <Motion.p
                      key={activeStage.id + "-inst"}
                      className="edu-inst-short"
                      initial={prefersReduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {activeStage.institutionShort}
                    </Motion.p>
                  </AnimatePresence>
                </div>

                <div
                  className="edu-stepper"
                  role="tablist"
                  aria-label="Education stages"
                  aria-orientation="vertical"
                >
                  <div className="edu-stepper-rail" aria-hidden="true">
                    <div
                      ref={railFillRef}
                      className="edu-stepper-rail-fill"
                    />
                  </div>

                  {EDUCATION_STAGES.map((stage, idx) => {
                    const isActive = idx === activeIndex;
                    const isPassed = idx < activeIndex;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        id={`edu-tab-${stage.id}`}
                        aria-selected={isActive}
                        aria-controls={`edu-panel-${stage.id}`}
                        className={[
                          "edu-step-btn",
                          isActive ? "is-active" : "",
                          isPassed ? "is-passed" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onClick={() => selectStage(idx)}
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                      >
                        <span className="edu-step-node" aria-hidden="true">
                          {isActive && !prefersReduced && (
                            <span className="edu-step-pulse" />
                          )}
                        </span>
                        <span className="edu-step-title">{stage.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Single Clean Glassmorphic Detail Card */}
              <div className="education-right">
                <AnimatePresence mode="wait" custom={direction}>
                  <Motion.article
                    key={activeStage.id}
                    ref={panelRef}
                    id={`edu-panel-${activeStage.id}`}
                    role="tabpanel"
                    aria-labelledby={`edu-tab-${activeStage.id}`}
                    className="edu-card"
                    custom={direction}
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, y: direction > 0 ? 18 : -18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReduced
                        ? undefined
                        : { opacity: 0, y: direction > 0 ? -14 : 14 }
                    }
                    transition={{ duration: 0.32, ease: EASE }}
                    onPointerMove={handlePointerMove}
                  >
                    <div
                      className="edu-card-strip"
                      style={{ background: activeStage.stripGradient }}
                      aria-hidden="true"
                    />
                    <div className="edu-card-glow" aria-hidden="true" />

                    <p className="edu-card-meta">
                      {activeStage.period} · {activeStage.affiliation} ·{" "}
                      {activeStage.location}
                    </p>

                    <h3 className="edu-card-degree">{activeStage.degree}</h3>
                    <p className="edu-card-institution">
                      {activeStage.institution}
                    </p>
                    <p className="edu-card-summary">{activeStage.summary}</p>

                    <div className="edu-card-chips">
                      {activeStage.coursework.map((subject, idx) => (
                        <Motion.span
                          key={subject}
                          className="edu-card-chip"
                          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.25,
                            delay: prefersReduced ? 0 : 0.05 + idx * 0.04,
                            ease: EASE,
                          }}
                        >
                          {subject}
                        </Motion.span>
                      ))}
                    </div>
                  </Motion.article>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
