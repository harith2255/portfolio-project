import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaTerminal } from "react-icons/fa";
import { PROJECTS_HEADER, SHIPPED_PROJECTS } from "../data/projectsData";
import ProjectGallery from "./ProjectGallery";
import "../styles/projects.css";

gsap.registerPlugin(ScrollTrigger);

const BEAM_COLORS = ["#f59e0b", "#4ade80", "#8b7cff"];

const Projects = () => {
  const bridgeRef = useRef(null);
  const backdropRef = useRef(null);
  const wireRef = useRef(null);
  const terminalRef = useRef(null);
  const typedCmdRef = useRef(null);
  const modulesCountRef = useRef(null);
  const bundleReadyRef = useRef(null);
  const progressBeamRef = useRef(null);
  const splitBeamRefs = useRef([]);
  const bridgeSlotRefs = useRef([]);
  const trackRef = useRef(null);
  const progressRef = useRef(null);
  const counterRef = useRef(null);
  const galleryCardRefs = useRef([]);
  const dockedChipRef = useRef(null);
  const titleInnerRef = useRef(null);
  const tabSwitchedRef = useRef(false);

  // GSAP ScrollTrigger: unified "wire -> build -> cards -> sideways slide"
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let cancelled = false;
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
      () => {
        const bridgeEl = bridgeRef.current;
        const expContainer = document.querySelector(
          "#experience .experience-container"
        );
        if (!bridgeEl) return undefined;

        const cards = bridgeSlotRefs.current.filter(Boolean);
        const beams = splitBeamRefs.current.filter(Boolean);
        const modProxy = { count: 0 };
        let lastModCount = -1;

        const headerWrapEl = bridgeEl.querySelector(".projects-header-wrap");

        gsap.set(backdropRef.current, { opacity: 0 });
        gsap.set(wireRef.current, { scaleY: 0, opacity: 1 });
        gsap.set(terminalRef.current, { opacity: 1, scale: 1, y: 0 });
        gsap.set(typedCmdRef.current, { clipPath: "inset(0 100% 0 0)" });
        gsap.set(progressBeamRef.current, { scaleX: 0 });
        gsap.set(bundleReadyRef.current, { opacity: 0 });
        gsap.set(beams, { opacity: 0, x: 0, y: 0, scaleX: 0.3 });
        gsap.set(cards, { opacity: 0.25, y: 28, scale: 0.95 });
        cards.forEach((c) => c.style.setProperty("--strip-scale", "0"));
        if (headerWrapEl) gsap.set(headerWrapEl, { opacity: 0 });
        gsap.set(dockedChipRef.current, { opacity: 0, scale: 0.85 });
        gsap.set(titleInnerRef.current, { yPercent: 110 });

        if (modulesCountRef.current) {
          modulesCountRef.current.textContent = "transforming 0 modules...";
        }

        let beamTargets = [
          { x: -240, y: 140 },
          { x: 0, y: 140 },
          { x: 240, y: 140 },
        ];
        let cachedMaxShift = 0;
        let lastClosestIdx = -1;

        const computeGeometry = () => {
          const termEl = terminalRef.current;
          if (termEl) {
            const tRect = termEl.getBoundingClientRect();
            const originX = tRect.left + tRect.width / 2;
            const originY = tRect.bottom - 18;
            beamTargets = cards.map((cardEl) => {
              const cRect = cardEl.getBoundingClientRect();
              return {
                x: cRect.left + cRect.width / 2 - originX,
                y: cRect.top - originY,
              };
            });
          }

          const gCards = galleryCardRefs.current.filter(Boolean);
          if (gCards.length > 0) {
            const first = gCards[0];
            const last = gCards[gCards.length - 1];
            const vw = window.innerWidth;
            cachedMaxShift = Math.max(
              0,
              last.offsetLeft + last.offsetWidth + first.offsetLeft - vw
            );
          }
        };

        computeGeometry();

        const updateGalleryFocus = (q) => {
          const gCards = galleryCardRefs.current.filter(Boolean);
          if (gCards.length === 0) return;
          const targetPos = q * Math.max(0, gCards.length - 1);
          const closest = Math.round(targetPos);

          gCards.forEach((card, idx) => {
            const distIdx = Math.abs(idx - targetPos);
            const k = Math.max(0, Math.min(1, 1 - distIdx * 0.72));
            card.style.setProperty("--k", k.toFixed(4));
            card.classList.toggle("is-focused", idx === closest);
          });

          if (counterRef.current && lastClosestIdx !== closest) {
            lastClosestIdx = closest;
            counterRef.current.textContent = `${closest + 1} / ${gCards.length}`;
          }
        };

        updateGalleryFocus(0);

        // Phase A: Entrance build & blend WHILE scrolling into #projects (top 85% -> top top)
        const enterTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: bridgeEl,
            start: "top 85%",
            end: "top top",
            scrub: 0.5,
            invalidateOnRefresh: true,
            onRefresh: computeGeometry,
            onToggle: ({ isActive }) => {
              bridgeEl.classList.toggle("is-scrubbing", isActive);
            },
            onUpdate: (self) => {
              if (self.progress >= 0.78 && !tabSwitchedRef.current) {
                tabSwitchedRef.current = true;
                window.dispatchEvent(
                  new CustomEvent("nav:set-active", { detail: "projects" })
                );
              } else if (self.progress < 0.75 && tabSwitchedRef.current) {
                tabSwitchedRef.current = false;
              }
            },
          },
        });

        if (expContainer) {
          enterTl.fromTo(
            expContainer,
            { opacity: 1, scale: 1 },
            { opacity: 0.35, scale: 0.96, duration: 0.45, immediateRender: false },
            0
          );
        }

        enterTl
          .to(wireRef.current, { scaleY: 1, duration: 0.2 }, 0)
          .to(typedCmdRef.current, { clipPath: "inset(0 0% 0 0)", duration: 0.35 }, 0.05)
          .to(progressBeamRef.current, { scaleX: 1, duration: 0.45 }, 0.05)
          .to(
            modProxy,
            {
              count: 48,
              duration: 0.42,
              onUpdate: () => {
                const next = Math.round(modProxy.count);
                if (next !== lastModCount && modulesCountRef.current) {
                  lastModCount = next;
                  modulesCountRef.current.textContent = `transforming ${next} modules...`;
                }
              },
            },
            0.06
          )
          .to(cards, { opacity: 0.6, duration: 0.3, stagger: 0.03 }, 0.15)
          .to(bundleReadyRef.current, { opacity: 1, duration: 0.08 }, 0.48)
          .to(wireRef.current, { opacity: 0, duration: 0.1 }, 0.5)
          .to(backdropRef.current, { opacity: 1, duration: 0.3 }, 0.45);

        beams.forEach((beamEl, idx) => {
          enterTl
            .to(
              beamEl,
              {
                opacity: 1,
                x: () => beamTargets[idx]?.x ?? 0,
                y: () => beamTargets[idx]?.y ?? 140,
                scaleX: 1,
                duration: 0.2,
              },
              0.5 + idx * 0.03
            )
            .to(beamEl, { opacity: 0, duration: 0.06 }, 0.7 + idx * 0.03);
        });

        cards.forEach((cardEl, idx) => {
          const stripProxy = { s: 0 };
          enterTl.to(
            stripProxy,
            {
              s: 1,
              duration: 0.16,
              onUpdate: () => {
                cardEl.style.setProperty("--strip-scale", stripProxy.s.toFixed(4));
              },
            },
            0.58 + idx * 0.04
          );
        });

        enterTl
          .to(
            cards,
            { opacity: 1, y: 0, scale: 1, stagger: 0.06, duration: 0.24 },
            0.56
          )
          .to(
            terminalRef.current,
            { opacity: 0, scale: 0.72, y: -24, duration: 0.18 },
            0.76
          );

        if (headerWrapEl) {
          enterTl.to(headerWrapEl, { opacity: 1, duration: 0.18 }, 0.8);
        }

        enterTl
          .to(dockedChipRef.current, { opacity: 1, scale: 1, duration: 0.18 }, 0.82)
          .to(titleInnerRef.current, { yPercent: 0, duration: 0.18 }, 0.8);

        // Phase B: Pinned Sideways Horizontal Scroll (fallback when waterfall flow is disabled)
        const waterfallActive = window.matchMedia(
          "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)"
        ).matches;

        if (!waterfallActive) {
          const slideProxy = { q: 0 };
          const slideTl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: bridgeEl,
              start: "top top",
              end: () => `+=${window.innerHeight * 2.4}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.6,
              anticipatePin: 1,
              fastScrollEnd: true,
              invalidateOnRefresh: true,
              onRefresh: computeGeometry,
              onToggle: ({ isActive }) => {
                bridgeEl.classList.toggle("is-scrubbing", isActive);
              },
            },
          });

          if (trackRef.current) {
            slideTl.to(trackRef.current, { x: () => -cachedMaxShift, duration: 1 }, 0);
          }
          if (progressRef.current) {
            slideTl.to(progressRef.current, { scaleX: 1, duration: 1 }, 0);
          }
          slideTl.to(
            slideProxy,
            {
              q: 1,
              duration: 1,
              onUpdate: () => updateGalleryFocus(slideProxy.q),
            },
            0
          );
        }

        return () => {
          bridgeEl.classList.remove("is-scrubbing");
          if (expContainer) gsap.set(expContainer, { clearProps: "opacity,scale" });
        };
      }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    const onWindowLoad = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    window.addEventListener("load", onWindowLoad, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", onWindowLoad);
      mm.revert();
    };
  }, []);

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <div ref={bridgeRef} className="ep-bridge-wrap" data-flow="projects-frame">
        <div ref={backdropRef} className="ep-bridge-backdrop" aria-hidden="true" />
        <div className="section-blueprint" aria-hidden="true" />
        <div className="ambient-orb proj-orb-a ambient-orb-drift-a" aria-hidden="true" />
        <div className="ambient-orb proj-orb-b ambient-orb-drift-b" aria-hidden="true" />
        <div className="projects-ambient" aria-hidden="true" />

        <div className="ep-wire-wrap" aria-hidden="true">
          <div ref={wireRef} className="ep-wire" />
        </div>

        <div className="ep-morph-stage" aria-hidden="true">
          <div ref={terminalRef} className="ep-terminal">
            <div className="ep-term-bar">
              <div className="ep-term-dots">
                <span className="ep-term-dot ep-dot-r" />
                <span className="ep-term-dot ep-dot-y" />
                <span className="ep-term-dot ep-dot-g" />
              </div>
              <span className="ep-term-title">vite build — projects.tsx</span>
              <span className="ep-term-spacer" />
            </div>
            <div className="ep-term-body">
              <p className="ep-term-cmd">
                <span className="ep-term-prompt">$</span>{" "}
                <span ref={typedCmdRef} className="ep-term-cmd-fixed">
                  npm run build:projects
                </span>
                <span className="ep-term-caret" />
              </p>
              <p ref={modulesCountRef} className="ep-term-log">
                transforming 0 modules...
              </p>
              <p ref={bundleReadyRef} className="ep-term-ready">
                ✓ bundle ready
              </p>
              <div className="ep-progress-track">
                <div ref={progressBeamRef} className="ep-progress-beam" />
              </div>
            </div>

            <div className="ep-split-beams">
              {BEAM_COLORS.map((color, idx) => (
                <span
                  key={color}
                  ref={(el) => {
                    splitBeamRefs.current[idx] = el;
                  }}
                  className="ep-split-beam"
                  style={{ background: color, boxShadow: `0 0 12px ${color}` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="projects-header-wrap">
          <header className="projects-header">
            <div>
              <p className="projects-eyebrow" data-flow="projects-fade">
                <FaTerminal aria-hidden="true" />
                <span>{PROJECTS_HEADER.eyebrow}</span>
              </p>
              <h2
                id="projects-heading"
                className="projects-title ep-title-mask"
                data-flow="projects-heading"
              >
                <span ref={titleInnerRef} className="ep-title-inner">
                  {PROJECTS_HEADER.title}
                </span>
              </h2>
              <p className="projects-subtitle" data-flow="projects-copy">
                {PROJECTS_HEADER.subtitle}
              </p>
            </div>

            <div className="ep-header-right" data-flow="projects-fade">
              <span ref={dockedChipRef} className="ep-docked-chip">
                build ✓ · {SHIPPED_PROJECTS.length} projects
              </span>
            </div>
          </header>
        </div>

        <ProjectGallery
          bridgeSlotRefs={bridgeSlotRefs}
          trackRefExternal={trackRef}
          progressRefExternal={progressRef}
          counterRefExternal={counterRef}
          galleryCardRefsExternal={galleryCardRefs}
        />
      </div>
    </section>
  );
};

export default Projects;
