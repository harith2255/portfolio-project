import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const PALETTE = ["#fbbf24", "#8b7cff", "#4ade80", "#ff7eb6", "#eceafe"];

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawRocketSprite(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1.18, 1.18);

  // Tail flame glow (lightweight concentric circles — avoids per-frame gradient allocation)
  ctx.fillStyle = "rgba(255, 126, 182, 0.32)";
  ctx.beginPath();
  ctx.arc(0, 16, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(0, 14, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 12.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Left & right fins
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-9, 13);
  ctx.lineTo(-3, 11);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, 6);
  ctx.lineTo(9, 13);
  ctx.lineTo(3, 11);
  ctx.closePath();
  ctx.fill();

  // Firecracker rocket cylinder
  ctx.fillStyle = "#eceafe";
  ctx.beginPath();
  ctx.roundRect(-4.5, -6, 9, 17, 2);
  ctx.fill();

  // Diagonal festive stripe
  ctx.fillStyle = "#8b7cff";
  ctx.fillRect(-4.5, -1, 9, 4.5);

  // Nose cone
  ctx.fillStyle = "#ff7eb6";
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(6, -6);
  ctx.lineTo(-6, -6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

const RocketLauncher = () => {
  const btnRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const [isLaunching, setIsLaunching] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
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

    // Defer 1 frame so the fixed canvas mounts cleanly
    requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setIsLaunching(false);
        return;
      }

      // Cap DPR at 1.25 to avoid 4K canvas fill-rate lag on high-DPI PC screens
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

      const targetX = vw * 0.5;
      const targetY = Math.max(120, Math.min(260, vh * 0.28));
      const zigAmp = Math.min(150, vw * 0.18);
      const flightDuration = 2200;

      // Trigger scroll-to-top ONCE instead of calling scrollTo every frame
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

      const sparks = [];
      const rings = [];
      let bursted = false;
      let popStage = 0;
      let startTime = null;
      let prevX = startX;
      let prevY = startY;

      const spawnBurst = (bx, by, count, speedScale = 1) => {
        rings.push({
          x: bx,
          y: by,
          radius: 4,
          maxRadius: 115 * speedScale,
          alpha: 0.9,
          color: speedScale > 0.8 ? "#8b7cff" : "#4ade80",
        });

        for (let i = 0; i < count; i += 1) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
          const speed = (2.2 + Math.random() * 4.8) * speedScale;
          sparks.push({
            x: bx,
            y: by,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.009 + Math.random() * 0.011,
            size: 1.8 + Math.random() * 2.2,
            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
            gravity: 0.038,
            trail: true,
          });
        }
      };

      const step = (now) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / flightDuration);
        const eased = easeInOutCubic(t);

        ctx.clearRect(0, 0, vw, vh);

        if (t < 1) {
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

          // Emit lightweight trailing firecracker embers along the zig-zag path
          for (let i = 0; i < 2; i += 1) {
            sparks.push({
              x: rx + (Math.random() - 0.5) * 4,
              y: ry + 10,
              vx: -dx * 0.14 + (Math.random() - 0.5) * 1.4,
              vy: 1.0 + Math.random() * 1.6,
              life: 1,
              decay: 0.022 + Math.random() * 0.018,
              size: 1.6 + Math.random() * 1.8,
              color: i === 0 ? "#fbbf24" : "#8b7cff",
              gravity: 0.025,
              trail: false,
            });
          }

          drawRocketSprite(ctx, rx, ry, angle);
          prevX = rx;
          prevY = ry;
        } else if (!bursted) {
          bursted = true;
          spawnBurst(targetX, targetY, 44, 1);
        }

        // Staggered secondary firecracker crackle pops in Hero
        if (bursted && popStage < 1 && elapsed >= flightDuration + 200) {
          popStage = 1;
          spawnBurst(targetX - 70, targetY + 26, 20, 0.72);
        }
        if (bursted && popStage < 2 && elapsed >= flightDuration + 400) {
          popStage = 2;
          spawnBurst(targetX + 74, targetY + 18, 20, 0.72);
        }

        // Update & draw shockwave rings
        for (let i = rings.length - 1; i >= 0; i -= 1) {
          const r = rings[i];
          r.radius += (r.maxRadius - r.radius) * 0.1;
          r.alpha *= 0.945;

          ctx.save();
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = Math.max(0, r.alpha);
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          if (r.alpha < 0.02) {
            rings.splice(i, 1);
          }
        }

        // Update & draw firecracker sparks
        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const p = sparks[i];
          const px = p.x;
          const py = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.975;
          p.vy = p.vy * 0.975 + p.gravity;
          p.life -= p.decay;

          if (p.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;

          if (p.trail) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * 0.8;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (!bursted || sparks.length > 0 || rings.length > 0) {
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

