const StageTracker = ({ labels, activeIndex, railFillRef, firstDotRef }) => {
  const ratio = labels.length > 1 ? activeIndex / (labels.length - 1) : 0;

  return (
    <ol className="edu-tracker">
      <div className="edu-tracker-rail" aria-hidden="true">
        <div
          ref={railFillRef}
          className="edu-tracker-rail-fill"
          style={{ transform: `scaleY(${ratio})` }}
        />
      </div>

      {labels.map((label, idx) => {
        const stateClass =
          idx === activeIndex ? "is-on" : idx < activeIndex ? "is-past" : "";

        return (
          <li key={label} className={`edu-tracker-item ${stateClass}`}>
            <span
              ref={idx === 0 ? firstDotRef : undefined}
              className="edu-tracker-dot"
              aria-hidden="true"
            />
            <span className="edu-tracker-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
};

export default StageTracker;
