import { useCallback, useState } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "framer-motion";
import {
  FaCode,
  FaExternalLinkAlt,
  FaGithub,
  FaTerminal,
} from "react-icons/fa";
import {
  PERSONAL_PROJECTS,
  PROJECTS_HEADER,
  SHIPPED_PROJECTS,
} from "../data/projectsData";
import BuildLoaderCurtain from "./BuildLoaderCurtain";
import ProjectGallery from "./ProjectGallery";
import "../styles/projects.css";

const EASE = [0.22, 1, 0.36, 1];

const FILTERS = [
  {
    id: "all",
    label: "All Projects",
    count: SHIPPED_PROJECTS.length + PERSONAL_PROJECTS.length,
  },
  {
    id: "shipped",
    label: "Shipped @ Design-Pods",
    count: SHIPPED_PROJECTS.length,
  },
  {
    id: "personal",
    label: "Personal Builds",
    count: PERSONAL_PROJECTS.length,
  },
];

const handleCardGlow = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--px", `${event.clientX - rect.left}px`);
  el.style.setProperty("--py", `${event.clientY - rect.top}px`);
};

const Projects = () => {
  const [filter, setFilter] = useState("all");
  const prefersReduced = useReducedMotion();

  const showShipped = filter === "all" || filter === "shipped";
  const showPersonal = filter === "all" || filter === "personal";

  const onFilterChange = useCallback((next) => {
    setFilter(next);
  }, []);

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <BuildLoaderCurtain />
      <div className="section-blueprint" aria-hidden="true" />
      <div className="ambient-orb proj-orb-a ambient-orb-drift-a" aria-hidden="true" />
      <div className="ambient-orb proj-orb-b ambient-orb-drift-b" aria-hidden="true" />
      <div className="projects-ambient" aria-hidden="true" />

      {/* Section Intro + Filter Bar */}
      <div className="projects-header-wrap">
        <Motion.header
          className="projects-header"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <div>
            <p className="projects-eyebrow">
              <FaTerminal aria-hidden="true" />
              <span>{PROJECTS_HEADER.eyebrow}</span>
            </p>
            <h2 id="projects-heading" className="projects-title">
              {PROJECTS_HEADER.title}
            </h2>
            <p className="projects-subtitle">{PROJECTS_HEADER.subtitle}</p>
          </div>

          <div
            className="projects-filter-bar glass-surface"
            role="tablist"
            aria-label="Filter projects"
          >
            {FILTERS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`projects-filter-btn ${isActive ? "is-active" : ""}`}
                  onClick={() => onFilterChange(tab.id)}
                >
                  {isActive && (
                    <Motion.span
                      className="projects-filter-bg"
                      layoutId="projects-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="projects-filter-label">
                    {tab.label}
                    <span className="projects-filter-count">{tab.count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Motion.header>
      </div>

      {/* Exact Previous Pinned Sideways Horizontal Scroll Gallery for Shipped Projects */}
      {showShipped && <ProjectGallery />}

      {/* Personal Full-Stack Builds */}
      <AnimatePresence mode="wait">
        {showPersonal && (
          <Motion.div
            key="personal-builds"
            className="projects-personal-wrap"
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="projects-band-header">
              <span className="projects-band-cmd">
                <FaCode aria-hidden="true" />
                <span>
                  <span className="projects-cmd-prompt">$</span> personal.builds
                </span>
              </span>
              <span className="projects-band-meta">
                {PERSONAL_PROJECTS.length} full-stack apps
              </span>
            </div>

            <div className="personal-projects-grid">
              {PERSONAL_PROJECTS.map((project, index) => (
                <Motion.article
                  key={project.id}
                  className="personal-card glass-card"
                  initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: prefersReduced ? 0 : index * 0.08,
                    ease: EASE,
                  }}
                  whileHover={prefersReduced ? undefined : { y: -6 }}
                  onPointerMove={handleCardGlow}
                >
                  <div
                    className="shipped-card-strip"
                    style={{ background: project.stripGradient }}
                    aria-hidden="true"
                  />
                  <div className="project-card-glow" aria-hidden="true" />

                  <div className="personal-card-media">
                    <img
                      src={project.image}
                      alt={`${project.name} preview`}
                      className="personal-card-img"
                      loading="lazy"
                    />
                    <div className="personal-card-sheen" aria-hidden="true" />
                  </div>

                  <div className="personal-card-body">
                    <p className="personal-card-category">{project.category}</p>
                    <h3 className="personal-card-name">{project.name}</h3>
                    <p className="personal-card-desc">{project.description}</p>

                    <div className="personal-card-tech">
                      {project.tech.map((item) => (
                        <span key={item} className="personal-tech-chip">
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="personal-card-actions">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-action-btn is-primary"
                      >
                        <span>Live Demo</span>
                        <FaExternalLinkAlt aria-hidden="true" />
                      </a>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-action-btn"
                      >
                        <FaGithub aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    </div>
                  </div>
                </Motion.article>
              ))}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
