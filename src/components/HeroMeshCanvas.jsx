import { forwardRef, useEffect, useRef } from "react";

const NODE_COLORS = ["#8b7cff", "#38bdf8", "#4ade80"];

function buildLattice(width, height) {
  const isCompact = width < 768;
  const cols = isCompact ? 6 : 10;
  const rows = isCompact ? 6 : 6;
  const cellW = width / cols;
  const cellH = height / rows;
  const nodes = [];

  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      // Deterministic organic jitter so layout feels architectural without grid stiffness
      const seed = Math.sin((r * 31 + c * 17) * 1.37);
      const seed2 = Math.cos((r * 19 + c * 43) * 1.13);
      const ax = c * cellW + seed * cellW * 0.24;
      const ay = r * cellH + seed2 * cellH * 0.24;
      nodes.push({
        ax,
        ay,
        x: ax,
        y: ay,
        vx: 0,
        vy: 0,
        phase: Math.abs(seed) * Math.PI * 2,
        speed: 0.45 + Math.abs(seed2) * 0.5,
        radius: 1.3 + Math.abs(seed) * 1.0,
        accent: NODE_COLORS[(r + c) % NODE_COLORS.length],
      });
    }
  }

  return { nodes, maxDist: Math.hypot(cellW, cellH) * 1.18 };
}

const HeroMeshCanvas = forwardRef((_, ref) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  const setRefs = (el) => {
    wrapRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const host = wrap?.parentElement;
    if (!wrap || !canvas || !host) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let maxDist = 180;
    let isVisible = true;
    let rafId = null;

    // Smoothed cursor state + subtle background click ripples
    const pointer = {
      active: false,
      tx: -999,
      ty: -999,
      x: -999,
      y: -999,
    };
    const ripples = [];

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const lattice = buildLattice(width, height);
      nodes = lattice.nodes;
      maxDist = lattice.maxDist;
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(236, 234, 254, 0.16)";
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.ax, n.ay, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now) => {
      if (!isVisible || motionMq.matches) {
        rafId = null;
        return;
      }

      const sec = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Smooth pointer tracking (lerp)
      if (pointer.active) {
        if (pointer.x < -500) {
          pointer.x = pointer.tx;
          pointer.y = pointer.ty;
        } else {
          pointer.x += (pointer.tx - pointer.x) * 0.14;
          pointer.y += (pointer.ty - pointer.y) * 0.14;
        }
      }

      const influenceR = 185;

      // Advance click ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += 7.5;
        rp.alpha *= 0.94;
        if (rp.alpha < 0.02 || rp.r > Math.max(width, height) * 0.65) {
          ripples.splice(i, 1);
        }
      }

      // Update node positions with gentle breathing, spring restore, magnetic pull & ripple displacement
      for (const n of nodes) {
        const breathX = Math.sin(sec * n.speed + n.phase) * 9;
        const breathY = Math.cos(sec * n.speed * 0.85 + n.phase) * 9;
        const homeX = n.ax + breathX;
        const homeY = n.ay + breathY;

        n.vx += (homeX - n.x) * 0.045;
        n.vy += (homeY - n.y) * 0.045;

        let energy = 0;

        if (pointer.active && pointerMq.matches) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < influenceR) {
            const norm = 1 - dist / influenceR;
            // Subtle magnetic attraction at outer ring, gentle cushion near core
            const force = dist < 56 ? -norm * 1.4 : norm * 1.85;
            n.vx += (dx / dist) * force;
            n.vy += (dy / dist) * force;
            energy = Math.max(energy, norm);
          }
        }

        for (const rp of ripples) {
          const dx = n.x - rp.x;
          const dy = n.y - rp.y;
          const dist = Math.hypot(dx, dy);
          const band = Math.abs(dist - rp.r);
          if (band < 46 && dist > 1) {
            const push = (1 - band / 46) * rp.alpha * 3.2;
            n.vx += (dx / dist) * push;
            n.vy += (dy / dist) * push;
            energy = Math.max(energy, (1 - band / 46) * rp.alpha);
          }
        }

        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
        n.energy = energy;
      }

      // Draw faint topological links + cursor-energized threads
      const maxDistSq = maxDist * maxDist;
      ctx.lineWidth = 1;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > maxDistSq) continue;

          const distFactor = 1 - Math.sqrt(dSq) / maxDist;
          const pairEnergy = Math.max(a.energy || 0, b.energy || 0);
          const alpha = 0.045 * distFactor + pairEnergy * distFactor * 0.42;
          if (alpha < 0.015) continue;

          ctx.strokeStyle =
            pairEnergy > 0.14
              ? `rgba(139, 124, 255, ${alpha.toFixed(3)})`
              : `rgba(236, 234, 254, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Draw soft cursor aura halo (single lightweight gradient around smoothed pointer)
      if (pointer.active && pointerMq.matches) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          210
        );
        halo.addColorStop(0, "rgba(139, 124, 255, 0.14)");
        halo.addColorStop(0.5, "rgba(56, 189, 248, 0.05)");
        halo.addColorStop(1, "rgba(8, 10, 20, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw click ripple rings
      for (const rp of ripples) {
        ctx.strokeStyle = `rgba(139, 124, 255, ${(rp.alpha * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw architectural nodes
      for (const n of nodes) {
        const e = n.energy || 0;
        const r = n.radius + e * 1.4;
        if (e > 0.15) {
          ctx.fillStyle = n.accent;
          ctx.globalAlpha = Math.min(0.92, 0.28 + e * 0.65);
        } else {
          ctx.fillStyle = "#eceafe";
          ctx.globalAlpha = 0.18;
        }
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (motionMq.matches) {
        stopLoop();
        drawStatic();
        return;
      }
      if (isVisible && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -999;
      pointer.y = -999;
    };

    const onPointerDown = (e) => {
      if (motionMq.matches) return;
      if (e.target && e.target.closest("a, button")) return;
      const rect = host.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 8,
        alpha: 0.75,
      });
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisible = entry.isIntersecting;
              if (isVisible) startLoop();
              else stopLoop();
            },
            { threshold: 0.02 }
          )
        : null;

    resize();
    startLoop();
    if (observer) observer.observe(host);

    const onMotionChange = () => startLoop();
    window.addEventListener("resize", resize);
    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown, { passive: true });
    motionMq.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      if (observer) observer.disconnect();
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
      motionMq.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div ref={setRefs} className="hero-mesh-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-mesh-canvas" />
    </div>
  );
});

HeroMeshCanvas.displayName = "HeroMeshCanvas";

export default HeroMeshCanvas;

