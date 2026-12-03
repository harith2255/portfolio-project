import { useCallback, useRef } from "react";
import { useCountUp } from "../hooks/useCountUp";

const StatTile = ({
  stat,
  index,
  isRevealed,
  gsapControlled = false,
  setTileRef,
  setNumberRef,
}) => {
  const localRef = useRef(null);
  const count = useCountUp(stat.target, !gsapControlled && isRevealed, 1400);

  const assignRef = useCallback(
    (el) => {
      localRef.current = el;
      if (setTileRef) setTileRef(el);
    },
    [setTileRef]
  );

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== "mouse") return;
    const el = localRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = localRef.current;
    if (!el) return;
    el.style.setProperty("--x", "-400px");
    el.style.setProperty("--y", "-400px");
  }, []);

  return (
    <div
      ref={assignRef}
      style={{ "--ti": index }}
      className={`edu-stat-tile ${
        !gsapControlled && isRevealed ? "is-revealed" : ""
      }`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="edu-stat-glow" aria-hidden="true" />
      <p ref={setNumberRef} className="edu-stat-number">
        {gsapControlled ? 0 : count}
      </p>
      <p className="edu-stat-label">{stat.label}</p>
    </div>
  );
};

export default StatTile;
