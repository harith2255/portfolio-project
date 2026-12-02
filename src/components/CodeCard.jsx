import { ABOUT_ME_LINES } from "../data/aboutMeCode";
import { useTypewriter } from "../hooks/useTypewriter";

const CodeLines = ({ lines, showCaret = false }) => (
  <div className="code-lines">
    {lines.map((tokens, lineIndex) => {
      const isLastLine = lineIndex === lines.length - 1;
      return (
        <div className="code-line" key={lineIndex}>
          <span className="code-gutter" aria-hidden="true">
            {lineIndex + 1}
          </span>
          <span className="code-content">
            {tokens.map((token, tokenIndex) => (
              <span key={tokenIndex} className={`tok-${token.type}`}>
                {token.text}
              </span>
            ))}
            {showCaret && isLastLine && (
              <span className="code-caret" aria-hidden="true" />
            )}
          </span>
        </div>
      );
    })}
  </div>
);

const CodeCard = ({ cardRef }) => {
  const { visibleLines, line, col, isDone, isSaved } = useTypewriter(
    ABOUT_ME_LINES,
    {
      startDelay: 650,
      charsPerTick: 3,
      intervalMs: 16,
      saveDelay: 500,
    }
  );

  return (
    <div className="code-card-column">
      <div
        ref={cardRef}
        className="code-card"
        aria-label="aboutMe.ts TypeScript developer profile"
      >
        {/* Title Bar */}
        <div className="code-card-titlebar">
          <div className="code-card-dots" aria-hidden="true">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>
          <span className="code-card-filename">
            {isSaved ? "aboutMe.ts" : "aboutMe.ts ●"}
          </span>
          <span className="code-card-spacer" aria-hidden="true" />
        </div>

        {/* Code Body with reserved height to prevent layout shift */}
        <div className="code-card-body">
          <div className="code-card-grid">
            <div className="code-card-ghost" aria-hidden="true">
              <CodeLines lines={ABOUT_ME_LINES} />
            </div>
            <div className="code-card-live">
              <CodeLines lines={visibleLines} showCaret={!isDone} />
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="code-card-statusbar">
          <span className="status-pos">
            Ln {line}, Col {col}
          </span>
          <span className="status-lang">TypeScript</span>
          <span className={`status-save ${isSaved ? "is-saved" : ""}`}>
            {isSaved ? "✓ saved" : "● unsaved"}
          </span>
        </div>
      </div>

      {/* Availability Status BELOW the card */}
      <div className="hero-availability">
        <span className="availability-dot-wrap" aria-hidden="true">
          <span className="availability-dot-ping" />
          <span className="availability-dot" />
        </span>
        <span>Currently working on a project</span>
      </div>
    </div>
  );
};

export default CodeCard;

