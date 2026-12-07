import { useCallback, useRef } from "react";
import TechChip from "./TechChip";

const LayerCard = ({
  layer,
  isActive,
  isDimmed,
  entranceIndex = 0,
  variant = "default",
  setCardRef,
}) => {
  const localRef = useRef(null);

  const assignRef = useCallback(
    (el) => {
      localRef.current = el;
      if (setCardRef) setCardRef(el);
    },
    [setCardRef]
  );

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== "mouse") return;
    const el = localRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div
      ref={assignRef}
      onPointerMove={handlePointerMove}
      style={{ "--si": entranceIndex }}
      data-flow={variant === "wide" ? "skills-tools" : "skills-node"}
      className={[
        "layer-card",
        variant === "wide" ? "layer-card-wide" : "",
        isActive ? "is-active" : "",
        isDimmed ? "is-dimmed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="layer-card-glow" aria-hidden="true" />
      <div className="layer-card-info">
        <p className="layer-card-label">{layer.label}</p>
        <h3 className="layer-card-title">{layer.title}</h3>
        <p className="layer-card-desc">{layer.description}</p>
      </div>
      <div className="layer-card-chips">
        {layer.chips.map((chip, idx) => (
          <TechChip key={chip.name} chip={chip} index={idx} />
        ))}
      </div>
    </div>
  );
};

export default LayerCard;

