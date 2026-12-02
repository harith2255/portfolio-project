import { useCallback, useRef } from "react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { TIMELINE_JOBS } from "../data/experienceData";
import { useRafScroll } from "../hooks/useRafScroll";
import JobEntry from "./JobEntry";

const Timeline = ({ activeJobId, onSelectJob }) => {
  const timelineRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const updateProgress = useCallback(() => {
    const el = timelineRef.current;
    if (!el) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      el.style.setProperty("--p", "1");
      return;
    }

    const rect = el.getBoundingClientRect();
    const raw =
      rect.height > 0 ? (window.innerHeight * 0.65 - rect.top) / rect.height : 0;
    const progress = Math.max(0.18, Math.min(1, raw));
    el.style.setProperty("--p", progress.toFixed(4));
  }, []);

  useRafScroll(updateProgress);

  return (
    <div ref={timelineRef} className="timeline">
      <div className="timeline-rail" aria-hidden="true">
        <div className="timeline-rail-fill">
          <span className="timeline-rail-spark" />
        </div>
        {/* Animated git branch-merge visual indicator */}
        <svg
          className="timeline-branch-svg"
          viewBox="0 0 28 80"
          fill="none"
          aria-hidden="true"
        >
          <Motion.path
            d="M 8 76 C 8 52, 24 46, 24 22 C 24 10, 12 6, 8 4"
            stroke="#8b7cff"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="3 3"
            initial={prefersReduced ? false : { pathLength: 0, opacity: 0.25 }}
            whileInView={{ pathLength: 1, opacity: 0.7 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
      </div>
      <div className="timeline-entries">
        {TIMELINE_JOBS.map((job, index) => (
          <JobEntry
            key={job.id}
            job={job}
            index={index}
            isSelected={job.id === activeJobId}
            onSelect={onSelectJob}
          />
        ))}
      </div>
    </div>
  );
};

export default Timeline;
