import { TIMELINE_JOBS } from "../data/experienceData";
import JobEntry from "./JobEntry";

const Timeline = ({ activeJobId, onSelectJob }) => {
  return (
    <div className="timeline" style={{ "--p": 1 }}>
      <div className="timeline-rail" aria-hidden="true">
        <div className="timeline-rail-fill">
          <span className="timeline-rail-spark" />
        </div>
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
