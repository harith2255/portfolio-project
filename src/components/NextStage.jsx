import { useRef } from "react";
import { useScrollReveal } from "../hooks/useScrollReveal";

const NextStage = ({ data }) => {
  const linkRef = useRef(null);
  const isRevealed = useScrollReveal(linkRef, { threshold: 0.92 });

  return (
    <a
      ref={linkRef}
      href={data.href}
      className={`edu-next-stage ${isRevealed ? "is-revealed" : ""}`}
    >
      <div className="edu-next-left">
        <div className="edu-next-eyebrow">
          <span className="edu-next-dot-wrap" aria-hidden="true">
            <span className="edu-next-dot-ping" />
            <span className="edu-next-dot" />
          </span>
          <span className="edu-next-label">{data.label}</span>
        </div>
        <h3 className="edu-next-title">{data.title}</h3>
        <p className="edu-next-desc">{data.description}</p>
      </div>

      <span className="edu-next-cta">
        <span className="edu-next-arrow" aria-hidden="true">
          {data.ctaPrefix}
        </span>{" "}
        <span>{data.ctaText}</span>
      </span>
    </a>
  );
};

export default NextStage;

