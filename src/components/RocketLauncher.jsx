import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const CORE_PALETTE = ["#ffffff", "#fbbf24", "#ff7eb6", "#8b7cff"];
const WILLOW_PALETTE = ["#fbbf24", "#8b7cff", "#4ade80", "#38bdf8", "#ff7eb6"];

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawRocketSprite(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1.16, 1.16);

  // Soft thruster plume (concentric circles avoid gradient allocations)
  ctx.fillStyle = "rgba(139, 124, 255, 0.25)";
  ctx.beginPath();
  ctx.arc(0, 17, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(251, 191, 36, 0.75)";
  ctx.beginPath();
  ctx.moveTo(-3.2, 11);
  ctx.lineTo(0, 22);
  ctx.lineTo(3.2, 11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 12, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Swept metallic fins
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.moveTo(-4, 5);
  ctx.lineTo(-9.5, 13);
  ctx.lineTo(-3.2, 10.5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, 5);
  ctx.lineTo(9.5, 13);
  ctx.lineTo(3.2, 10.5);
  ctx.closePath();
  ctx.fill();

  // Sleek fuselage
  ctx.fillStyle = "#eceafe";
  ctx.beginPath();
  ctx.roundRect(-4.2, -7, 8.4, 18, 2.2);
  ctx.fill();

  // Accent collar & trim
  ctx.fillStyle = "#8b7cff";
  ctx.fillRect(-4.2, -2, 8.4, 4);
  ctx.fillStyle = "#4ade80";
  ctx.fillRect(-4.2, 5, 8.4, 1.8);

  // Nose cone
  ctx.fillStyle = "#ff7eb6";
  ctx.beginPath();
  ctx.moveTo(0, -16.5);
  ctx.lineTo(5.6, -6.8);
  ctx.lineTo(-5.6, -6.8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawRibbon(ctx, ribbon) {
  if (ribbon.length < 2) return;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 1; i < ribbon.length; i += 1) {
    const prev = ribbon[i - 1];
    const curr = ribbon[i];
    const ratio = i / ribbon.length;
    const alpha = ratio * curr.alpha;
    if (alpha <= 0.01) continue;

    // Outer violet halo stroke
    ctx.strokeStyle = `rgba(139, 124, 255, ${(alpha * 0.42).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, 8 * ratio);
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();

    // Inner gold-white core stroke
    ctx.strokeStyle = `rgba(251, 191, 36, ${(alpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, 3.2 * ratio);
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();
  }

  ctx.restore();
}

const RocketLauncher = () => {
  const btnRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const litTimerRef = useRef(null);
  const [isLaunching, setIsLaunching] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (litTimerRef.current !== null) {
        window.clearTimeout(litTimerRef.current);
      }
    };
  }, []);

  const handleLaunch = () => {
    if (isLaunching) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const btn = btnRef.current;
    if (!btn) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const rect = btn.getBoundingClientRect();
    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;
    const startScrollY = window.scrollY || window.pageYOffset || 0;

    setIsLaunching(true);

    requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setIsLaunching(false);
        return;
      }

      // Cap DPR at 1.25 to keep PC fill-rate crisp and lag-free
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsLaunching(false);
        return;
      }
      ctx.scale(dpr, dpr);

      const fallbackX = vw > 900 ? vw * 0.74 : vw * 0.5;
      const fallbackY =
        vw > 900 ? Math.max(120, vh * 0.22) : Math.max(140, vh * 0.36);
      let targetX = fallbackX;
      let targetY = fallbackY;
      const zigAmp = Math.min(145, vw * 0.17);
      const flightDuration = 2200;
      const codeCardEl = document.querySelector(".hero .code-card");

      const getCardEdgeTarget = () => {
        if (!codeCardEl) return null;
        const r = codeCardEl.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return null;
        if (r.bottom < 0 || r.top > vh) return null;
        return {
          x: Math.min(vw - 24, Math.max(24, r.right - 22)),
          y: Math.min(vh - 60, Math.max(68, r.top + 14)),
          rect: r,
        };
      };

      // Single Lenis scroll call so it runs cleanly in parallel with rAF
      const lenis = window.__lenis;
      if (startScrollY > 0) {
        if (lenis && typeof lenis.scrollTo === "function") {
          lenis.scrollTo(0, {
            duration: flightDuration / 1000,
            easing: easeInOutCubic,
            lock: true,
          });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }

      const ribbon = [];
      const sparks = [];
      const rings = [];
      const blooms = [];
      let ignited = false;
      let bursted = false;
      let popStage = 0;
      let startTime = null;
      let prevX = startX;
      let prevY = startY;

      const emitSpark = ({
        x,
        y,
        vx,
        vy,
        decay,
        size,
        color,
        gravity,
        drag,
        maxHistory,
        glitter = false,
      }) => {
        sparks.push({
          x,
          y,
          vx,
          vy,
          life: 1,
          decay,
          size,
          color,
          gravity,
          drag,
          glitter,
          phase: Math.random() * Math.PI * 2,
          history: [{ x, y }],
          maxHistory,
        });
      };

      const spawnChrysanthemum = (bx, by, scale = 1) => {
        blooms.push({ x: bx, y: by, radius: 18 * scale, maxRadius: 110 * scale, alpha: 0.75 });

        rings.push({
          x: bx,
          y: by,
          radius: 6,
          maxRadius: 118 * scale,
          alpha: 0.85,
          color: scale >= 0.9 ? "#8b7cff" : "#4ade80",
        });

        // Inner bright core rays
        const coreCount = Math.round(24 * scale);
        for (let i = 0; i < coreCount; i += 1) {
          const angle = (Math.PI * 2 * i) / coreCount + (Math.random() - 0.5) * 0.2;
          const speed = (3.4 + Math.random() * 3.8) * scale;
          emitSpark({
            x: bx,
            y: by,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            decay: 0.015 + Math.random() * 0.01,
            size: 2.0,
            color: CORE_PALETTE[i % CORE_PALETTE.length],
            gravity: 0.028,
            drag: 0.96,
            maxHistory: 5,
          });
        }

        // Outer drooping willow + glitter shimmer trails
        const willowCount = Math.round(32 * scale);
        for (let i = 0; i < willowCount; i += 1) {
          const angle = (Math.PI * 2 * i) / willowCount + (Math.random() - 0.5) * 0.22;
          const speed = (2.0 + Math.random() * 3.4) * scale;
          emitSpark({
            x: bx,
            y: by,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            decay: 0.0085 + Math.random() * 0.008,
            size: 2.2,
            color: WILLOW_PALETTE[Math.floor(Math.random() * WILLOW_PALETTE.length)],
            gravity: 0.044,
            drag: 0.976,
            maxHistory: 7,
            glitter: true,
          });
        }
      };

      const step = (now) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / flightDuration);
        const eased = easeInOutCubic(t);

        ctx.clearRect(0, 0, vw, vh);

        // Initial launchpad ignition sparks
        if (!ignited) {
          ignited = true;
          for (let i = 0; i < 12; i += 1) {
            const a = -Math.PI + Math.random() * Math.PI;
            const s = 1.4 + Math.random() * 2.6;
            emitSpark({
              x: startX,
              y: startY,
              vx: Math.cos(a) * s,
              vy: Math.sin(a) * s * 0.6,
              decay: 0.032,
              size: 1.7,
              color: i % 2 === 0 ? "#fbbf24" : "#8b7cff",
              gravity: 0.05,
              drag: 0.94,
              maxHistory: 3,
            });
          }
        }

        let rocketFrame = null;

        if (t < 1) {
          const cardTarget = getCardEdgeTarget();
          if (cardTarget) {
            targetX = cardTarget.x;
            targetY = cardTarget.y;
          }

          const baseX = startX + (targetX - startX) * eased;
          const baseY = startY + (targetY - startY) * eased;
          const zigOffset =
            Math.sin(t * Math.PI * 6) * zigAmp * Math.sin(t * Math.PI);
          const rx = baseX + zigOffset;
          const ry = baseY;

          const dx = rx - prevX;
          const dy = ry - prevY;
          const angle =
            Math.hypot(dx, dy) > 0.1 ? Math.atan2(dy, dx) + Math.PI / 2 : 0;

          ribbon.push({ x: rx, y: ry, alpha: 1 });
          if (ribbon.length > 22) ribbon.shift();

          // Subtle trailing glitter sparks off the rocket thruster
          if (Math.random() > 0.25) {
            emitSpark({
              x: rx + (Math.random() - 0.5) * 3,
              y: ry + 9,
              vx: -dx * 0.12 + (Math.random() - 0.5) * 1.1,
              vy: 0.9 + Math.random() * 1.4,
              decay: 0.028 + Math.random() * 0.02,
              size: 1.6,
              color: Math.random() > 0.45 ? "#fbbf24" : "#8b7cff",
              gravity: 0.025,
              drag: 0.95,
              maxHistory: 3,
              glitter: true,
            });
          }

          rocketFrame = { rx, ry, angle };
          prevX = rx;
          prevY = ry;
        } else {
          // Fade out trailing flight ribbon after impact
          for (let i = 0; i < ribbon.length; i += 1) {
            ribbon[i].alpha *= 0.82;
          }
          if (!bursted) {
            bursted = true;
            const cardTarget = getCardEdgeTarget();
            if (cardTarget) {
              targetX = cardTarget.x;
              targetY = cardTarget.y;
            }
            spawnChrysanthemum(targetX, targetY, 1);

            if (codeCardEl) {
              codeCardEl.classList.add("is-firecracker-lit");
              if (litTimerRef.current !== null) {
                window.clearTimeout(litTimerRef.current);
              }
              litTimerRef.current = window.setTimeout(() => {
                codeCardEl.classList.remove("is-firecracker-lit");
                litTimerRef.current = null;
              }, 680);
            }
          }
        }

        // Delayed crackle bursts along Hero terminal edge
        if (bursted && popStage < 1 && elapsed >= flightDuration + 200) {
          popStage = 1;
          spawnChrysanthemum(targetX - 42, targetY + 14, 0.58);
        }
        if (bursted && popStage < 2 && elapsed >= flightDuration + 400) {
          popStage = 2;
          spawnChrysanthemum(targetX + 22, targetY + 38, 0.55);
        }

        drawRibbon(ctx, ribbon);

        // Additive glow rendering for blooms, rings, and tapered comet sparks
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let i = blooms.length - 1; i >= 0; i -= 1) {
          const b = blooms[i];
          b.radius += (b.maxRadius - b.radius) * 0.16;
          b.alpha *= 0.87;

          ctx.fillStyle = `rgba(139, 124, 255, ${(b.alpha * 0.3).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(251, 191, 36, ${(b.alpha * 0.4).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();

          if (b.alpha < 0.02) blooms.splice(i, 1);
        }

        for (let i = rings.length - 1; i >= 0; i -= 1) {
          const r = rings[i];
          r.radius += (r.maxRadius - r.radius) * 0.12;
          r.alpha *= 0.92;

          ctx.strokeStyle = r.color;
          ctx.globalAlpha = Math.max(0, r.alpha);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();

          if (r.alpha < 0.02) rings.splice(i, 1);
        }

        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const p = sparks[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.life -= p.decay;

          if (p.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          p.history.push({ x: p.x, y: p.y });
          if (p.history.length > p.maxHistory) p.history.shift();

          const shimmer =
            p.glitter && p.life < 0.65
              ? 0.52 + 0.48 * Math.sin(elapsed * 0.045 + p.phase)
              : 1;
          const alpha = Math.max(0, p.life * shimmer);

          // Tapered comet tail segments
          for (let j = 1; j < p.history.length; j += 1) {
            const h0 = p.history[j - 1];
            const h1 = p.history[j];
            const segRatio = j / p.history.length;
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = alpha * segRatio * 0.85;
            ctx.lineWidth = Math.max(0.7, p.size * segRatio);
            ctx.beginPath();
            ctx.moveTo(h0.x, h0.y);
            ctx.lineTo(h1.x, h1.y);
            ctx.stroke();
          }

          // Bright star tip
          ctx.fillStyle = p.life > 0.7 ? "#ffffff" : p.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.9, p.size * 0.65 * p.life), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Mask out Hero terminal interior during burst so fireworks glow from behind its edge
        if (bursted) {
          const cardTarget = getCardEdgeTarget();
          if (cardTarget) {
            const r = cardTarget.rect;
            ctx.save();
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = "#000";
            ctx.beginPath();
            ctx.roundRect(r.left + 2, r.top + 2, r.width - 4, r.height - 4, 14);
            ctx.fill();
            ctx.restore();
          }
        }

        // Draw crisp rocket sprite on top while in flight
        if (rocketFrame) {
          drawRocketSprite(ctx, rocketFrame.rx, rocketFrame.ry, rocketFrame.angle);
        }

        if (
          !bursted ||
          sparks.length > 0 ||
          rings.length > 0 ||
          blooms.length > 0
        ) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, vw, vh);
          rafRef.current = null;
          setIsLaunching(false);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    });
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`contact-rocket-btn ${isLaunching ? "is-launching" : ""}`}
        onClick={handleLaunch}
        aria-label="Launch rocket cracker back to top"
        title="Launch to top"
      >
        <span className="rocket-btn-icon" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Nose cone */}
            <path d="M12 2L16 8H8L12 2Z" fill="#ff7eb6" />
            {/* Body */}
            <rect x="8.5" y="8" width="7" height="9" rx="1.5" fill="#eceafe" />
            <rect x="8.5" y="11" width="7" height="2.6" fill="#8b7cff" />
            {/* Fins */}
            <path d="M8.5 13.5L5 17.5L8.5 16.5V13.5Z" fill="#fbbf24" />
            <path d="M15.5 13.5L19 17.5L15.5 16.5V13.5Z" fill="#fbbf24" />
            {/* Fuse spark */}
            <circle className="rocket-fuse-spark" cx="12" cy="20" r="2" fill="#fbbf24" />
          </svg>
        </span>
        <span className="rocket-btn-label">launch ~/</span>
      </button>

      {isLaunching &&
        typeof document !== "undefined" &&
        createPortal(
          <canvas
            ref={canvasRef}
            className="rocket-launch-canvas"
            aria-hidden="true"
          />,
          document.body
        )}
    </>
  );
};

export default RocketLauncher;
