const SectionTransition = ({ label, indexLabel }) => {
  return (
    <div data-seam className="section-seam" aria-hidden="true">
      <div className="section-seam-glow" />
      <div className="section-seam-line" />
      <div className="section-seam-pill">
        <span className="section-seam-index">{indexLabel}</span>
        <span className="section-seam-sep">/</span>
        <span className="section-seam-label">{label}</span>
      </div>
    </div>
  );
};

export default SectionTransition;
