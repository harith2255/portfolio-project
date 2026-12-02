const Connector = ({ offsetSeconds = 0 }) => {
  return (
    <div
      className="skills-connector"
      aria-hidden="true"
      style={{
        "--req-delay": `${offsetSeconds}s`,
        "--res-delay": `${offsetSeconds + 1.3}s`,
      }}
    >
      <div className="connector-line" />
      <span className="connector-dot connector-dot-req" />
      <span className="connector-dot connector-dot-res" />
    </div>
  );
};

export default Connector;

