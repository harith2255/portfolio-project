import { useCallback, useRef } from "react";
import { TIMELINE_JOBS } from "../data/experienceData";
import { useRafScroll } from "../hooks/useRafScroll";
import JobEntry from "./JobEntry";

const Timeline = () => {
  const timelineRef = useRef(null);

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
      rect.height > 0 ? (window.innerHeight * 0.6 - rect.top) / rect.height : 0;
    const progress = Math.max(0, Math.min(1, raw));
    el.style.setProperty("--p", progress.toFixed(4));
  }, []);

  useRafScroll(updateProgress);

  return (
    <div ref={timelineRef} className="timeline">
      <div className="timeline-rail" aria-hidden="true">
        <div className="timeline-rail-fill" />
      </div>
      <div className="timeline-entries">
        {TIMELINE_JOBS.map((job) => (
          <JobEntry key={job.id} job={job} />
        ))}
      </div>
    </div>
  );
};

export default Timeline;

