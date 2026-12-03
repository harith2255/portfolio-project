import { useCallback, useEffect, useRef, useState } from "react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { FaCodeBranch, FaMapMarkerAlt } from "react-icons/fa";

const EASE = [0.22, 1, 0.36, 1];

function prefersReducedMotionStatic() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const JobEntry = ({ job, index, isSelected, onSelect }) => {
  const entryRef = useRef(null);
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(() => prefersReducedMotionStatic());
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (isVisible) return undefined;
    const el = entryRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  const handlePointerMove = useCallback((event) => {
    if (event.pointerType !== "mouse" || !cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--jx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--jy", `${event.clientY - rect.top}px`);
  }, []);

  return (
    <Motion.article
      ref={entryRef}
      className={[
        "timeline-entry",
        isVisible ? "is-visible" : "",
        isSelected ? "is-selected" : "",
        job.isCurrent ? "is-current" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      initial={prefersReduced ? false : { opacity: 0, x: -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.12, ease: EASE }}
      onPointerMove={handlePointerMove}
    >
      {/* Timeline Commit Node */}
      <span className="timeline-dot" aria-hidden="true">
        {job.isCurrent && !prefersReduced && (
          <span className="timeline-dot-pulse" />
        )}
      </span>

      {/* Git-log Card */}
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        className={`exp-job-card ${isSelected ? "is-selected" : ""}`}
        onClick={() => onSelect(job.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(job.id);
          }
        }}
      >
        <div className="exp-job-glow" aria-hidden="true" />

        {/* Top Commit & Status Bar */}
        <div className="exp-job-topbar">
          <div className="exp-commit-group">
            <span className="exp-commit-badge">
              <FaCodeBranch aria-hidden="true" />
              <span>{job.commit}</span>
            </span>
            <span className="exp-type-badge">{job.type}</span>
          </div>

          <div className="exp-date-group">
            {job.isCurrent && (
              <span className="exp-live-badge">
                <span className="exp-live-dot" aria-hidden="true" />
                Active
              </span>
            )}
            <span className="timeline-date">{job.date}</span>
          </div>
        </div>

        {/* Role & Company */}
        <h3 className="timeline-role">
          <span>{job.role}</span>{" "}
          <span className="timeline-company">{job.company}</span>
        </h3>

        <p className="exp-job-location">
          <FaMapMarkerAlt aria-hidden="true" />
          <span>
            {job.location} · {job.duration}
          </span>
        </p>

        <p className="timeline-note">{job.note}</p>

        {/* Staggered Git-Diff Highlights */}
        {job.highlights.length > 0 && (
          <ul className="timeline-list">
            {job.highlights.map((item, idx) => (
              <Motion.li
                key={item}
                className="timeline-list-item"
                initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReduced ? 0 : 0.14 + idx * 0.08,
                  ease: EASE,
                }}
              >
                <span className="timeline-plus" aria-hidden="true">
                  +
                </span>
                <span>{item}</span>
              </Motion.li>
            ))}
          </ul>
        )}

        {/* Per-role Tech Stack */}
        <div className="exp-job-footer">
          <div className="exp-job-stack">
            {job.stack.map((tech) => (
              <span key={tech} className="exp-stack-chip">
                {tech}
              </span>
            ))}
          </div>
          <span className="exp-inspect-hint">
            {isSelected ? "Inspecting scope" : "Click to inspect →"}
          </span>
        </div>
      </div>
    </Motion.article>
  );
};

export default JobEntry;
