import { useCallback, useRef } from "react";
import { useCountUp } from "../hooks/useCountUp";

const StatTile = ({ stat, index, isRevealed }) => {
  const tileRef = useRef(null);
  const count = useCountUp(stat.target, isRevealed, 1400);

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== "mouse") return;
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = tileRef.current;
    if (!el) return;
    el.style.setProperty("--x", "-400px");
    el.style.setProperty("--y", "-400px");
  }, []);

  return (
    <div
      ref={tileRef}
      style={{ "--ti": index }}
      className={`edu-stat-tile ${isRevealed ? "is-revealed" : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="edu-stat-glow" aria-hidden="true" />
      <p className="edu-stat-number">{count}</p>
      <p className="edu-stat-label">{stat.label}</p>
    </div>
  );
};

export default StatTile;

