import { useEffect, useRef, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const JobEntry = ({ job }) => {
  const entryRef = useRef(null);
  const [isVisible, setIsVisible] = useState(() => prefersReducedMotion());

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
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <article
      ref={entryRef}
      className={`timeline-entry ${isVisible ? "is-visible" : ""}`}
    >
      <span className="timeline-dot" aria-hidden="true" />
      <p className="timeline-date">{job.date}</p>
      <h3 className="timeline-role">
        <span>{job.role}</span>{" "}
        <span className="timeline-company">{job.company}</span>
      </h3>
      <p className="timeline-note">{job.note}</p>
      {job.highlights.length > 0 && (
        <ul className="timeline-list">
          {job.highlights.map((item, idx) => (
            <li key={idx} className="timeline-list-item">
              <span className="timeline-plus" aria-hidden="true">
                +
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

export default JobEntry;

