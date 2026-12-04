import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (x) => x * x * (3 - 2 * x);
const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const LN_Z = Math.log(6.5);

const HeroExperienceGate = ({ hero, experience }) => {
  const gateRef = useRef(null);
  const stageRef = useRef(null);
  const flashRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let cancelled = false;
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
      () => {
        const ctx = gsap.context(() => {
          const gateEl = gateRef.current;
          const stageEl = stageRef.current;
          const flashEl = flashRef.current;
          const expEl = document.getElementById("experience");
          if (!gateEl || !stageEl || !expEl) return undefined;

          const heroEl = stageEl.querySelector("#home");
          const leftEl = stageEl.querySelector(".hero-content");
          const rightCompEl = stageEl.querySelector(".hero-card-stage");
          const cardTiltEl = stageEl.querySelector(".code-card-tilt");
          const cardEl = stageEl.querySelector(".code-card");
          const sideWidgetEl = stageEl.querySelector(".hero-availability");
          const codeLayerEl = stageEl.querySelector(".code-card-grid");
          const gitLogLayerEl = stageEl.querySelector(".code-card-gitlog");
          const termStripEl = stageEl.querySelector(".code-card-term-strip");
          const typedCmdEl = stageEl.querySelector(".term-strip-cmd");
          const gridEl = stageEl.querySelector(".hero-mesh-layer");
          const orbEls = [
            stageEl.querySelector(".hero-orb-a"),
            stageEl.querySelector(".hero-orb-b"),
          ].filter(Boolean);

          const expInnerEl = expEl.querySelector(".experience-depth-wrap");
          const expPieces = [
            { el: expEl.querySelector(".experience-header"), d: 0.45 },
            { el: expEl.querySelector(".experience-timeline-col"), d: 0.52 },
            { el: expEl.querySelector(".exp-inspector-sticky"), d: 0.6 },
          ];

          if (!heroEl || !leftEl || !rightCompEl || !cardEl || !expInnerEl) {
            return undefined;
          }

          gateEl.dataset.heroExpGate = "active";

          let pass = 1;
          let passEndY = 1;
          let centerDx = 0;
          let centerDy = 0;
          let lastTabMode = null;

          const measure = () => {
            const vh = window.innerHeight || 1;
            const vw = window.innerWidth || 1;
            const gateRect = gateEl.getBoundingClientRect();
            const gateTop = gateRect.top + window.scrollY;
            pass = Math.max(1, gateRect.height - vh);
            passEndY = gateTop + pass;

            gateEl.dataset.gateEndY = String(Math.round(passEndY));
            expEl.dataset.passY = String(Math.round(passEndY));

            const prevRightTransform = rightCompEl.style.transform;
            const prevCardTransform = cardEl.style.transform;
            rightCompEl.style.transform = "none";
            cardEl.style.transform = "none";
            const cardRect = cardEl.getBoundingClientRect();
            rightCompEl.style.transform = prevRightTransform;
            cardEl.style.transform = prevCardTransform;

            centerDx = vw / 2 - (cardRect.left + cardRect.width / 2);
            centerDy = vh / 2 - (cardRect.top + cardRect.height / 2);
          };

          const setTabOnce = (tabId) => {
            if (lastTabMode === tabId) return;
            lastTabMode = tabId;
            window.dispatchEvent(
              new CustomEvent("nav:set-active", { detail: tabId })
            );
          };

          const update = (progress, currentScrollY) => {
            const P = clamp01(progress);
            const a = smooth(clamp01(P / 0.2));
            const side = smooth(clamp01((P - 0.04) / 0.14));
            const b = smooth(clamp01((P - 0.1) / 0.16));
            const zp = clamp01((P - 0.14) / 0.62);
            const e = easeInOutCubic(zp);

            // Track progress state & gently flatten hover 3D tilt so zoomed typography stays crisp
            heroEl.dataset.gateProgress = P.toFixed(4);
            if (cardTiltEl && P > 0.002 && cardTiltEl.style.transform) {
              cardTiltEl.style.transform = "";
            }

            // Counter-translate Experience cleanly to pin visually until scrollY >= passEndY
            const dy = currentScrollY < passEndY ? currentScrollY - passEndY : 0;
            expEl.style.transform =
              dy !== 0 ? `translate3d(0, ${dy.toFixed(2)}px, 0)` : "translate3d(0, 0px, 0)";

            // Act 1: Hero resolves into centered git-log card
            leftEl.style.opacity = String(1 - a);
            leftEl.style.transform = `translate3d(${(-80 * a).toFixed(2)}px, 0, 0)`;
            leftEl.style.pointerEvents = a > 0.3 ? "none" : "";

            rightCompEl.style.transform = `translate3d(${(centerDx * a).toFixed(
              2
            )}px, ${(centerDy * a).toFixed(2)}px, 0)`;

            if (sideWidgetEl) {
              sideWidgetEl.style.opacity = String(1 - side);
              sideWidgetEl.style.pointerEvents = side > 0.3 ? "none" : "";
            }

            if (codeLayerEl) codeLayerEl.style.opacity = String(1 - b);
            if (gitLogLayerEl) gitLogLayerEl.style.opacity = String(b);

            if (termStripEl) {
              const stripOpacity = smooth(clamp01((P - 0.05) / 0.06));
              termStripEl.style.opacity = stripOpacity.toFixed(4);
              termStripEl.style.transform = `translate3d(0, ${(
                (1 - stripOpacity) *
                12
              ).toFixed(2)}px, 0)`;
            }
            if (typedCmdEl) {
              const cmdReveal = clamp01((P - 0.08) / 0.12);
              typedCmdEl.style.clipPath = `inset(0 ${(
                (1 - cmdReveal) *
                100
              ).toFixed(2)}% 0 0)`;
            }

            // Act 2: Camera push into HEAD commit line (keep typography sharp without blur)
            const cardScale = (1 + 0.12 * a) * Math.exp(LN_Z * e);
            const cardOpacity = 1 - smooth(clamp01((zp - 0.6) / 0.3));

            cardEl.style.transformOrigin = "center center";
            cardEl.style.transform = `scale(${cardScale.toFixed(4)})`;
            cardEl.style.opacity = cardOpacity.toFixed(4);

            // World depth: grid + aurora glows + swap flash
            if (gridEl) {
              const gridScale = 1 + 2.4 * e;
              const gridOpacity = 1 - 0.7 * e;
              gridEl.style.transform = `scale(${gridScale.toFixed(4)})`;
              gridEl.style.opacity = gridOpacity.toFixed(4);
            }

            orbEls.forEach((orbEl, idx) => {
              const orbScale = 1 + (0.8 + 0.4 * idx) * e;
              orbEl.style.scale = orbScale.toFixed(4);
            });

            if (flashEl) {
              const flashVal =
                0.55 * Math.sin(Math.PI * clamp01((zp - 0.45) / 0.45));
              flashEl.style.opacity = flashVal.toFixed(4);
            }

            // Act 3: Real Experience arrives from depth
            const expOpacity = smooth(clamp01((zp - 0.42) / 0.3));
            const innerScale = 0.7 + 0.3 * easeOutCubic(clamp01((zp - 0.42) / 0.55));
            expEl.style.opacity = expOpacity.toFixed(4);
            expEl.style.pointerEvents = P > 0.85 ? "auto" : "none";
            expInnerEl.style.transform = `scale(${innerScale.toFixed(4)})`;

            for (const piece of expPieces) {
              if (!piece.el) continue;
              const t = smooth(clamp01((zp - piece.d) / 0.4));
              const y = (1 - t) * 40;
              const s = 0.9 + 0.1 * t;
              piece.el.style.transform = `translate3d(0, ${y.toFixed(
                2
              )}px, 0) scale(${s.toFixed(4)})`;
            }

            setTabOnce(P > 0.55 ? "experience" : "home");
          };

          measure();

          const trigger = ScrollTrigger.create({
            trigger: gateEl,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              measure();
              update(self.progress, self.scroll());
            },
            onToggle: ({ isActive }) => {
              gateEl.classList.toggle("is-gate-active", isActive);
              expEl.classList.toggle("is-gate-active", isActive);
            },
            onUpdate: (self) => {
              update(self.progress, self.scroll());
            },
          });

          update(trigger.progress, trigger.scroll());

          return () => {
            trigger.kill();
            gateEl.classList.remove("is-gate-active");
            expEl.classList.remove("is-gate-active");
            delete gateEl.dataset.heroExpGate;
            delete gateEl.dataset.gateEndY;
            delete expEl.dataset.passY;
            delete heroEl.dataset.gateProgress;

            leftEl.style.opacity = "";
            leftEl.style.transform = "";
            leftEl.style.pointerEvents = "";
            rightCompEl.style.transform = "";
            if (sideWidgetEl) {
              sideWidgetEl.style.opacity = "";
              sideWidgetEl.style.pointerEvents = "";
            }
            if (codeLayerEl) codeLayerEl.style.opacity = "";
            if (gitLogLayerEl) gitLogLayerEl.style.opacity = "";
            if (termStripEl) {
              termStripEl.style.opacity = "";
              termStripEl.style.transform = "";
            }
            if (typedCmdEl) typedCmdEl.style.clipPath = "";

            cardEl.style.transformOrigin = "";
            cardEl.style.transform = "";
            cardEl.style.filter = "";
            cardEl.style.opacity = "";

            if (gridEl) {
              gridEl.style.transform = "";
              gridEl.style.opacity = "";
            }
            orbEls.forEach((orbEl) => {
              orbEl.style.scale = "";
            });
            if (flashEl) flashEl.style.opacity = "0";

            expEl.style.transform = "";
            expEl.style.opacity = "";
            expEl.style.pointerEvents = "";
            expInnerEl.style.transform = "";
            for (const piece of expPieces) {
              if (piece.el) piece.el.style.transform = "";
            }
          };
        });

        return () => ctx.revert();
      }
    );

    const refreshTrigger = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshTrigger);
    }

    const onLoad = () => refreshTrigger();
    if (document.readyState === "complete") {
      refreshTrigger();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    const imgElements = Array.from(document.images || []);
    const pendingImgHandlers = [];
    for (const img of imgElements) {
      if (!img.complete) {
        img.addEventListener("load", refreshTrigger, { once: true });
        pendingImgHandlers.push(img);
      }
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      for (const img of pendingImgHandlers) {
        img.removeEventListener("load", refreshTrigger);
      }
      mm.revert();
    };
  }, []);

  return (
    <>
      <div ref={gateRef} className="hero-exp-gate">
        <div ref={stageRef} className="hero-sticky-stage">
          {hero}
        </div>
      </div>

      <div ref={flashRef} className="hero-flash-overlay" aria-hidden="true" />

      {experience}
    </>
  );
};

export default HeroExperienceGate;
