import { useState } from "react";
import {
  AnimatePresence,
  motion as Motion,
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

const Experience = () => {
  const [activeJobId, setActiveJobId] = useState(TIMELINE_JOBS[0].id);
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

      <div className="experience-depth-wrap">
        <div className="experience-container">
          {/* Header Row */}
          <header className="experience-header">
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
          </header>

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
                <div className="exp-metrics-grid">
                  {EXPERIENCE_METRICS.map((metric) => (
                    <div key={metric.label} className="exp-metric-box">
                      <span className="exp-metric-val">
                        {metric.value}
                        {metric.suffix}
                      </span>
                      <span className="exp-metric-label">{metric.label}</span>
                    </div>
                  ))}
                </div>

                {/* Role-Synced Architecture & Scope Card */}
                <AnimatePresence mode="wait" initial={false}>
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
                        {activeJob.scope.domains.map((dom) => (
                          <div key={dom.name} className="exp-domain-tile">
                            <h4 className="exp-domain-name">{dom.name}</h4>
                            <p className="exp-domain-detail">{dom.detail}</p>
                          </div>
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
      </div>
      {/* 30vh bottom gradient fade into Projects background */}
      <div className="experience-bottom-fade" aria-hidden="true" />
    </section>
  );
};

export default Experience;
