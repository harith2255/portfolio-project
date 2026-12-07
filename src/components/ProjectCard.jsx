const handleCardGlow = (event) => {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--px", `${event.clientX - rect.left}px`);
  el.style.setProperty("--py", `${event.clientY - rect.top}px`);
};

const ProjectCard = ({ project, setCardRef, setBridgeSlotRef }) => {
  return (
    <div ref={setBridgeSlotRef} className="exp-card-bridge-slot">
      <article
        ref={setCardRef}
        className="exp-project-card glass-card"
        data-flow="projects-card"
        onPointerMove={handleCardGlow}
      >
        {project.bloomColor && (
          <div
            className="exp-card-bloom"
            style={{ background: project.bloomColor }}
            aria-hidden="true"
          />
        )}
        <div
          className="exp-card-strip"
          style={{ background: project.stripGradient }}
          aria-hidden="true"
        />
        <div className="exp-card-border-sheen" aria-hidden="true" />
        <div className="project-card-glow" aria-hidden="true" />

        {project.image && (
          <div className="exp-card-media">
            <img
              src={project.image}
              alt={`${project.name} interface preview`}
              className="exp-card-img"
              loading="lazy"
              decoding="async"
            />
            <div className="exp-card-media-overlay" aria-hidden="true" />
            <div className="exp-card-sheen" aria-hidden="true" />
          </div>
        )}

        <div className="exp-card-body">
          <div className="exp-card-meta-row">
            <p className="exp-card-domain">{project.domain}</p>
            <span className="exp-card-status">Production</span>
          </div>
          <h3 className="exp-card-name">{project.name}</h3>
          <p className="exp-card-desc">{project.description}</p>
          <div className="exp-card-chips">
            {project.chips.map((chip) => (
              <span key={chip} className="exp-card-chip">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
};

export default ProjectCard;
