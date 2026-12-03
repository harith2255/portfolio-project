import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion as Motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  FaArrowDown,
  FaBriefcase,
  FaLayerGroup,
  FaServer,
} from "react-icons/fa";
import {
  EXPERIENCE_HEADER,
  EXPERIENCE_METRICS,
  TIMELINE_JOBS,
} from "../data/experienceData";
import Timeline from "./Timeline";
import "../styles/experience.css";

const EASE = [0.22, 1, 0.36, 1];

const AnimatedMetric = ({ value, suffix, label, shouldStart, prefersReduced }) => {
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (!shouldStart) return undefined;
    if (prefersReduced) {
      setDisplay(value);
      return undefined;
    }

    let rafId = null;
    const duration = 650;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(eased * value));
      if (elapsed < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [shouldStart, value, prefersReduced]);

  return (
    <div className="exp-metric-box">
      <span className="exp-metric-val">
        {display}
        {suffix}
      </span>
      <span className="exp-metric-label">{label}</span>
    </div>
  );
};

const Experience = () => {
  const [activeJobId, setActiveJobId] = useState(TIMELINE_JOBS[0].id);
  const metricsRef = useRef(null);
  const metricsInView = useInView(metricsRef, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();

  const activeJob =
    TIMELINE_JOBS.find((j) => j.id === activeJobId) || TIMELINE_JOBS[0];

  return (
    <section
      id="experience"
      className="experience-section"
      aria-labelledby="experience-heading"
    >
      <div className="section-blueprint" aria-hidden="true" />
      <div className="ambient-orb exp-orb-a ambient-orb-drift-a" aria-hidden="true" />
      <div className="ambient-orb exp-orb-b ambient-orb-drift-b" aria-hidden="true" />
      <div className="experience-ambient" aria-hidden="true" />

      <div className="experience-container">
        {/* Header Row */}
        <Motion.header
          className="experience-header"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <div>
            <p className="experience-eyebrow">
              <FaBriefcase aria-hidden="true" />
              <span>{EXPERIENCE_HEADER.eyebrow}</span>
            </p>
            <h2 id="experience-heading" className="experience-title">
              {EXPERIENCE_HEADER.title}
            </h2>
            <p className="experience-subtitle">{EXPERIENCE_HEADER.subtitle}</p>
          </div>

          <div className="experience-header-actions">
            <div className="exp-role-pills" role="group" aria-label="Filter role scope">
              {TIMELINE_JOBS.map((job) => {
                const isActive = job.id === activeJobId;
                return (
                  <button
                    key={job.id}
                    type="button"
                    className={`exp-role-pill ${isActive ? "is-active" : ""}`}
                    onClick={() => setActiveJobId(job.id)}
                  >
                    {isActive && (
                      <Motion.span
                        className="exp-role-pill-bg"
                        layoutId="exp-role-pill-bg"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="exp-role-pill-text">
                      {job.isCurrent ? "Full Stack (Current)" : "MERN Intern"}
                    </span>
                  </button>
                );
              })}
            </div>

            <a href="#projects" className="exp-projects-jump">
              <span>Explore Projects</span>
              <FaArrowDown aria-hidden="true" />
            </a>
          </div>
        </Motion.header>

        {/* Two-Column Workspace: Timeline Left + Sticky Scope Inspector Right */}
        <div className="experience-workspace">
          <div className="experience-timeline-col">
            <Timeline activeJobId={activeJobId} onSelectJob={setActiveJobId} />
          </div>

          <aside
            className="experience-inspector-col"
            aria-label="Engineering scope and impact"
          >
            <div className="exp-inspector-sticky">
              {/* Career Metrics Strip */}
              <div ref={metricsRef} className="exp-metrics-grid">
                {EXPERIENCE_METRICS.map((metric) => (
                  <AnimatedMetric
                    key={metric.label}
                    value={metric.value}
                    suffix={metric.suffix}
                    label={metric.label}
                    shouldStart={metricsInView}
                    prefersReduced={prefersReduced}
                  />
                ))}
              </div>

              {/* Role-Synced Architecture & Scope Card */}
              <AnimatePresence mode="wait">
                <Motion.div
                  key={activeJob.id}
                  className="exp-scope-card"
                  initial={
                    prefersReduced ? false : { opacity: 0, y: 14, scale: 0.985 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReduced
                      ? undefined
                      : { opacity: 0, y: -10, scale: 0.985 }
                  }
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <div className="exp-scope-header">
                    <span className="exp-scope-tag">{activeJob.scope.tag}</span>
                    <span className="exp-scope-period">{activeJob.date}</span>
                  </div>

                  <h3 className="exp-scope-title">
                    {activeJob.scope.headline}
                  </h3>
                  <p className="exp-scope-summary">{activeJob.scope.summary}</p>

                  {/* Domain Ownership 2x2 Grid */}
                  <div className="exp-scope-section">
                    <p className="exp-scope-label">
                      <FaLayerGroup aria-hidden="true" />
                      <span>System &amp; Module Ownership</span>
                    </p>
                    <div className="exp-domains-grid">
                      {activeJob.scope.domains.map((dom, idx) => (
                        <Motion.div
                          key={dom.name}
                          className="exp-domain-tile"
                          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.28,
                            delay: prefersReduced ? 0 : 0.05 + idx * 0.05,
                            ease: EASE,
                          }}
                        >
                          <h4 className="exp-domain-name">{dom.name}</h4>
                          <p className="exp-domain-detail">{dom.detail}</p>
                        </Motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Cloud & Tooling Strip */}
                  <div className="exp-scope-section">
                    <p className="exp-scope-label">
                      <FaServer aria-hidden="true" />
                      <span>Infrastructure &amp; Practices</span>
                    </p>
                    <div className="exp-infra-chips">
                      {activeJob.scope.infra.map((item) => (
                        <span key={item} className="exp-infra-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Smooth Bridge to Next Section (#projects) */}
                  <a href="#projects" className="exp-bridge-cta">
                    <span>
                      Next section: <strong>Projects</strong> (Shipped &amp;
                      Personal)
                    </span>
                    <FaArrowDown aria-hidden="true" />
                  </a>
                </Motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </div>
      </div>
      {/* 30vh bottom gradient fade into Projects background */}
      <div className="experience-bottom-fade" aria-hidden="true" />
    </section>
  );
};

export default Experience;
