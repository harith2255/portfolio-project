const TechChip = ({ chip, size = "sm", index = 0 }) => {
  return (
    <span
      className={`tech-chip ${size === "lg" ? "tech-chip-lg" : ""}`}
      data-flow="skills-chip"
      style={{ "--ci": index }}
    >
      {chip.dot ? (
        <span className="tech-chip-dot" aria-hidden="true" />
      ) : (
        <svg className="tech-chip-icon" aria-hidden="true">
          <use href={`#icon-${chip.icon}`} />
        </svg>
      )}
      <span className="tech-chip-label">{chip.name}</span>
    </span>
  );
};

export default TechChip;

