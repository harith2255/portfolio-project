import { useCallback, useRef } from "react";
import { ABOUT_ME_LINES } from "../data/aboutMeCode";
import { useTypewriter } from "../hooks/useTypewriter";

const CodeLines = ({ lines, showCaret = false, activeLine = null }) => (
  <div className="code-lines">
    {lines.map((tokens, lineIndex) => {
      const lineNumber = lineIndex + 1;
      const isLastLine = lineIndex === lines.length - 1;
      const isActiveLine = activeLine === lineNumber;
      return (
        <div
          className={`code-line ${isActiveLine ? "is-active-line" : ""}`}
          key={lineIndex}
        >
          <span className="code-gutter" aria-hidden="true">
            {lineNumber}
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

const CodeCard = ({
  cardRef,
  codeLayerRef,
  gitLogLayerRef,
  termStripRef,
  typedCmdRef,
  availabilityRef,
}) => {
  const { visibleLines, line, col, isDone, isSaved } = useTypewriter(
    ABOUT_ME_LINES,
    {
      startDelay: 650,
      charsPerTick: 3,
      intervalMs: 16,
      saveDelay: 500,
    }
  );

  const localCardRef = useRef(null);

  const assignCardRef = useCallback(
    (el) => {
      localCardRef.current = el;
      if (cardRef) cardRef.current = el;
    },
    [cardRef]
  );

  const handleCardPointerMove = useCallback((e) => {
    if (e.pointerType !== "mouse" || !localCardRef.current) return;
    const rect = localCardRef.current.getBoundingClientRect();
    localCardRef.current.style.setProperty("--cx", `${e.clientX - rect.left}px`);
    localCardRef.current.style.setProperty("--cy", `${e.clientY - rect.top}px`);
  }, []);

  const handleCardPointerLeave = useCallback(() => {
    if (!localCardRef.current) return;
    localCardRef.current.style.setProperty("--cx", "-300px");
    localCardRef.current.style.setProperty("--cy", "-300px");
  }, []);

  return (
    <div className="code-card-column">
      <div
        ref={assignCardRef}
        className="code-card"
        aria-label="aboutMe.ts TypeScript developer profile"
        onPointerMove={handleCardPointerMove}
        onPointerLeave={handleCardPointerLeave}
      >
        <div className="code-card-border-sheen" aria-hidden="true" />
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

        {/* Code Body with reserved height + overlaid git-log layer for checkout transition */}
        <div className="code-card-body">
          <div ref={codeLayerRef} className="code-card-grid">
            <div className="code-card-ghost" aria-hidden="true">
              <CodeLines lines={ABOUT_ME_LINES} />
            </div>
            <div className="code-card-live">
              <CodeLines
                lines={visibleLines}
                showCaret={!isDone}
                activeLine={!isDone ? line : null}
              />
            </div>
          </div>

          <div
            ref={gitLogLayerRef}
            className="code-card-gitlog"
            aria-hidden="true"
          >
            <div className="gitlog-entry is-head">
              <div className="gitlog-meta">
                <span className="gitlog-hash">c8e41b0</span>
                <span className="gitlog-branch">HEAD -&gt; main</span>
                <span className="gitlog-date">Nov 2025 – Present</span>
              </div>
              <p className="gitlog-title">
                Full Stack Developer{" "}
                <span className="gitlog-org">@ Design-Pods</span>
              </p>
              <p className="gitlog-desc">
                Production ERP, HRM &amp; CRM systems · Node.js, Express,
                PostgreSQL, React &amp; AWS
              </p>
            </div>

            <div className="gitlog-entry">
              <div className="gitlog-meta">
                <span className="gitlog-hash">a4f9c2e</span>
                <span className="gitlog-date">Aug – Sep 2025</span>
              </div>
              <p className="gitlog-title">
                MERN Stack Intern{" "}
                <span className="gitlog-org">@ Design-Pods</span>
              </p>
              <p className="gitlog-desc">
                Built React interfaces and Express APIs before joining full time
              </p>
            </div>
          </div>
        </div>

        {/* Scrubbed Terminal Strip (slides up during git checkout phase) */}
        <div
          ref={termStripRef}
          className="code-card-term-strip"
          aria-hidden="true"
        >
          <span className="term-strip-prompt">$</span>
          <span
            ref={typedCmdRef}
            className="term-strip-cmd term-strip-cmd-fixed"
          >
            git checkout experience
          </span>
          <span className="term-strip-caret" />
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
      <div ref={availabilityRef} className="hero-availability">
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
