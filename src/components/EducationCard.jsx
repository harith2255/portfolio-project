import { useCallback, useEffect, useRef, useState } from "react";
import { useScrollReveal } from "../hooks/useScrollReveal";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const StageIcon = ({ type }) => {
  return (
    <svg
      className="edu-card-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "cap" && (
        <>
          <path d="M12 3 2 8l10 5 10-5-10-5Z" />
          <path d="M6 10.5V15c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
        </>
      )}
      {type === "book" && (
        <>
          <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z" />
          <path d="M8 7h6M8 11h6" />
        </>
      )}
      {type === "school" && (
        <path d="M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6" />
      )}
    </svg>
  );
};

const EducationCard = ({
  card,
  isActive,
  setCardRef,
  ringFgRef,
  gsapControlled = false,
}) => {
  const localRef = useRef(null);
  const [jsReady, setJsReady] = useState(false);
  const scrollRevealed = useScrollReveal(localRef, { threshold: 0.9 });
  const isRevealed = gsapControlled ? true : scrollRevealed;

  useEffect(() => {
    if (!prefersReducedMotion()) {
      setJsReady(true);
    }
  }, []);

  const assignRef = useCallback(
    (el) => {
      localRef.current = el;
      if (setCardRef) setCardRef(el);
    },
    [setCardRef]
  );

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = localRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);

    if (rect.width > 0 && rect.height > 0) {
      const nx = (x / rect.width - 0.5) * 2;
      const ny = (y / rect.height - 0.5) * 2;
      const rotateY = clamp(nx * 6, -6, 6);
      const rotateX = clamp(-ny * 5, -5, 5);
      el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    }
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = localRef.current;
    if (!el) return;
    el.style.setProperty("--x", "-400px");
    el.style.setProperty("--y", "-400px");
    if (!prefersReducedMotion()) {
      el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
  }, []);

  return (
    <article
      ref={assignRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={[
        "edu-stage-card",
        jsReady && !isRevealed ? "is-pre" : "",
        isRevealed ? "is-revealed" : "",
        isActive ? "is-active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="edu-card-border-light" aria-hidden="true" />
      <div className="edu-card-cursor-glow" aria-hidden="true" />
      <span className="edu-card-watermark" aria-hidden="true">
        {card.watermark}
      </span>

      {/* Top Row */}
      <div className="edu-card-top edu-stagger" style={{ "--ii": 0 }}>
        <span className="edu-card-tag-wrap">
          <StageIcon type={card.icon} />
          <span className="edu-card-tag">{card.tag}</span>
        </span>
        <span className="edu-card-date">{card.date}</span>
      </div>

      {/* Body + Optional Progress Ring */}
      <div className="edu-card-body">
        <div className="edu-card-main">
          <div className="edu-card-heading edu-stagger" style={{ "--ii": 1 }}>
            <h3 className="edu-card-title">{card.title}</h3>
            <p className="edu-card-institution">{card.institution}</p>
          </div>

          <p className="edu-card-desc edu-stagger" style={{ "--ii": 2 }}>
            {card.description}
          </p>

          {card.chips.length > 0 && (
            <div className="edu-card-chips edu-stagger" style={{ "--ii": 3 }}>
              {card.chips.map((chip) => (
                <span key={chip} className="edu-card-chip">
                  <span className="edu-chip-dot" aria-hidden="true" />
                  <span>{chip}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {card.ringLabel && (
          <div className="edu-card-ring" aria-label={card.ringLabel}>
            <svg viewBox="0 0 44 44" className="edu-ring-svg" aria-hidden="true">
              <circle
                cx="22"
                cy="22"
                r="18"
                strokeWidth="3"
                className="edu-ring-bg"
              />
              <circle
                ref={ringFgRef}
                cx="22"
                cy="22"
                r="18"
                strokeWidth="3"
                strokeDasharray="113.1"
                className="edu-ring-fg"
              />
            </svg>
            <span className="edu-ring-label">{card.ringLabel}</span>
          </div>
        )}
      </div>
    </article>
  );
};

export default EducationCard;

