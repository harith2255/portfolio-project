const BuildLoaderCurtain = () => {
  return (
    <div className="loader-curtain-overlay" aria-hidden="true">
      <div className="loader-card">
        <div className="loader-card-bar">
          <div className="loader-dots">
            <span className="loader-dot loader-dot-r" />
            <span className="loader-dot loader-dot-y" />
            <span className="loader-dot loader-dot-g" />
          </div>
          <span className="loader-card-title">vite build — projects.tsx</span>
          <span className="loader-card-spacer" />
        </div>

        <div className="loader-card-body">
          <p className="loader-cmd">
            <span className="loader-prompt">$</span> npm run build:projects
          </p>
          <p className="loader-log">transforming 48 modules...</p>
          <p className="loader-log loader-log-ready">✓ bundle ready</p>

          <div className="loader-progress-track">
            <div className="loader-progress-fill" />
          </div>
        </div>
      </div>

      <div className="loader-hem" />
    </div>
  );
};

export default BuildLoaderCurtain;
