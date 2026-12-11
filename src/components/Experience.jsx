import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion as Motion,
  useReducedMotion,
} from "framer-motion";
import { FaArrowDown, FaBriefcase } from "react-icons/fa";
import { EXPERIENCE_HEADER, TIMELINE_JOBS } from "../data/experienceData";
import "../styles/experience.css";

gsap.registerPlugin(ScrollTrigger);

const EASE = [0.22, 1, 0.36, 1];

const Experience = () => {
  const sectionRef = useRef(null);
  const depthWrapRef = useRef(null);
  const [activeJobId, setActiveJobId] = useState(TIMELINE_JOBS[0].id);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || TIMELINE_JOBS.length < 2) return undefined;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: () => {
        const gateActive = Boolean(
          document.querySelector("[data-hero-exp-gate='active']")
        );
        if (gateActive) {
          setActiveJobId((prev) =>
            prev === TIMELINE_JOBS[0].id ? prev : TIMELINE_JOBS[0].id
          );
          if (depthWrapRef.current) {
            depthWrapRef.current.style.maskImage = "";
            depthWrapRef.current.style.webkitMaskImage = "";
          }
          return;
        }

        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));

        const idx = p >= 0.35 ? 1 : 0;
        const nextId = TIMELINE_JOBS[idx].id;
        setActiveJobId((prev) => (prev === nextId ? prev : nextId));

        if (depthWrapRef.current) {
          const t = p <= 0.72 ? 0 : Math.min(1, (p - 0.72) / 0.28);
          if (t <= 0.001) {
            depthWrapRef.current.style.maskImage = "";
            depthWrapRef.current.style.webkitMaskImage = "";
          } else {
            const solidStop = Math.round(100 - t * 48);
            const mask = `linear-gradient(to bottom, #000 0%, #000 ${solidStop}%, transparent 100%)`;
            depthWrapRef.current.style.maskImage = mask;
            depthWrapRef.current.style.webkitMaskImage = mask;
          }
        }
      },
    });

    return () => st.kill();
  }, []);

  const activeJob =
    TIMELINE_JOBS.find((j) => j.id === activeJobId) || TIMELINE_JOBS[0];

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="experience-section"
      aria-labelledby="experience-heading"
    >
      <div className="section-blueprint" aria-hidden="true" />
      <div
        className="ambient-orb exp-orb-a ambient-orb-drift-a"
        aria-hidden="true"
      />
      <div
        className="ambient-orb exp-orb-b ambient-orb-drift-b"
        aria-hidden="true"
      />
      <div className="experience-ambient" aria-hidden="true" />

      <div ref={depthWrapRef} className="experience-depth-wrap">
        <div className="experience-container">
          <header className="experience-header">
            <p className="experience-eyebrow">
              <FaBriefcase aria-hidden="true" />
              <span>{EXPERIENCE_HEADER.eyebrow}</span>
            </p>
            <h2 id="experience-heading" className="experience-title">
              {EXPERIENCE_HEADER.title}
            </h2>
            <p className="experience-subtitle">{EXPERIENCE_HEADER.subtitle}</p>
          </header>

          <div className="experience-workspace">
            {/* Left: Minimalist Git-Commit Rail */}
            <div
              className="experience-timeline-col"
              role="tablist"
              aria-label="Career roles"
            >
              <div className="exp-rail" aria-hidden="true" />
              {TIMELINE_JOBS.map((job) => {
                const isActive = job.id === activeJobId;
                return (
                  <button
                    key={job.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`exp-commit-item ${isActive ? "is-active" : ""}`}
                    onClick={() => setActiveJobId(job.id)}
                  >
                    <span className="exp-commit-node" aria-hidden="true">
                      {isActive && (
                        <Motion.span
                          className="exp-commit-node-glow"
                          layoutId="exp-commit-glow"
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 30,
                          }}
                        />
                      )}
                    </span>

                    <div className="exp-commit-meta">
                      <div className="exp-commit-top">
                        <span className="exp-commit-branch">{job.commit}</span>
                        <span className="exp-commit-date">{job.date}</span>
                      </div>
                      <span className="exp-commit-role">{job.role}</span>
                      <span className="exp-commit-company">{job.company}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Spacious Minimalist Role Detail Panel */}
            <aside
              className="experience-inspector-col"
              aria-label="Role details"
            >
              <div className="exp-inspector-sticky">
                <AnimatePresence mode="wait" initial={false}>
                  <Motion.article
                    key={activeJob.id}
                    className="exp-detail-panel"
                    initial={
                      prefersReduced ? false : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <div className="exp-detail-head">
                      <div>
                        <h3 className="exp-detail-role">
                          {activeJob.role}{" "}
                          <span className="exp-detail-at">
                            {activeJob.company}
                          </span>
                        </h3>
                        <p className="exp-detail-sub">
                          {activeJob.location} · {activeJob.type} ·{" "}
                          {activeJob.date}
                        </p>
                      </div>
                      {activeJob.isCurrent && (
                        <span className="exp-detail-badge">
                          <span className="exp-detail-dot" aria-hidden="true" />
                          Active
                        </span>
                      )}
                    </div>

                    <p className="exp-detail-summary">{activeJob.note}</p>

                    <ul className="exp-detail-list">
                      {activeJob.highlights.map((item) => (
                        <li key={item} className="exp-detail-li">
                          <span className="exp-detail-plus" aria-hidden="true">
                            +
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="exp-detail-footer">
                      <div className="exp-detail-tech">
                        {(activeJob.stack || []).map((t) => (
                          <span key={t} className="exp-detail-tag">
                            {t}
                          </span>
                        ))}
                      </div>

                      <a href="#projects" className="exp-detail-next">
                        <span>Explore Projects</span>
                        <FaArrowDown aria-hidden="true" />
                      </a>
                    </div>
                  </Motion.article>
                </AnimatePresence>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
