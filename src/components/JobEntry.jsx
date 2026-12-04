import { useCallback, useRef } from "react";
import { FaCodeBranch, FaMapMarkerAlt } from "react-icons/fa";

const JobEntry = ({ job, isSelected, onSelect }) => {
  const cardRef = useRef(null);

  const handlePointerMove = useCallback((event) => {
    if (event.pointerType !== "mouse" || !cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--jx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--jy", `${event.clientY - rect.top}px`);
  }, []);

  return (
    <article
      className={[
        "timeline-entry",
        "is-visible",
        isSelected ? "is-selected" : "",
        job.isCurrent ? "is-current" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onPointerMove={handlePointerMove}
    >
      {/* Timeline Commit Node */}
      <span className="timeline-dot" aria-hidden="true">
        {job.isCurrent && <span className="timeline-dot-pulse" />}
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

        {/* Git-Diff Highlights */}
        {job.highlights.length > 0 && (
          <ul className="timeline-list">
            {job.highlights.map((item) => (
              <li key={item} className="timeline-list-item">
                <span className="timeline-plus" aria-hidden="true">
                  +
                </span>
                <span>{item}</span>
              </li>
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
    </article>
  );
};

export default JobEntry;
