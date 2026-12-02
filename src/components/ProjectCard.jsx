const ProjectCard = ({ project, setCardRef }) => {
  return (
    <article ref={setCardRef} className="exp-project-card">
      <div
        className="exp-card-strip"
        style={{ background: project.stripGradient }}
        aria-hidden="true"
      />
      <p className="exp-card-domain">{project.domain}</p>
      <h4 className="exp-card-name">{project.name}</h4>
      <p className="exp-card-desc">{project.description}</p>
      <div className="exp-card-chips">
        {project.chips.map((chip) => (
          <span key={chip} className="exp-card-chip">
            {chip}
          </span>
        ))}
      </div>
    </article>
  );
};

export default ProjectCard;

