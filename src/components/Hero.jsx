import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXPERIENCE_METRICS } from "../data/experienceData";
import CodeCard from "./CodeCard";

gsap.registerPlugin(ScrollTrigger);

const NAME_CHARS = "Harith K P".split("");

const SOCIAL_LINKS = [
  { label: "github", href: "https://github.com/harith2255" },
  { label: "linkedin", href: "https://www.linkedin.com/in/harith-kp" },
  { label: "instagram", href: "https://www.instagram.com/__hxrithh__" },
];

const Hero = () => {
  const heroRef = useRef(null);
  const orbARef = useRef(null);
  const orbBRef = useRef(null);
  const glowShiftRef = useRef(null);
  const dotGridRef = useRef(null);

  const leftColRef = useRef(null);
  const primaryBtnRef = useRef(null);

  const cardStageRef = useRef(null);
  const cardRef = useRef(null);
  const codeLayerRef = useRef(null);
  const gitLogLayerRef = useRef(null);
  const termStripRef = useRef(null);
  const typedCmdRef = useRef(null);
  const availabilityRef = useRef(null);

  const expStageRef = useRef(null);
  const expHeadCardRef = useRef(null);
  const expRailFillRef = useRef(null);
  const expStatRefs = useRef([]);
  const expStatNumRefs = useRef([]);
  const hasCountedRef = useRef(false);

  const effectsEnabledRef = useRef(false);

  // Pointer capabilities for tilt, spotlight, dot-grid mask & magnetic button
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");

    const syncCapabilities = () => {
      effectsEnabledRef.current = !motionMq.matches && pointerMq.matches;
      if (!effectsEnabledRef.current && heroRef.current) {
        heroRef.current.style.removeProperty("--mx");
        heroRef.current.style.removeProperty("--my");
      }
      if (!effectsEnabledRef.current && cardRef.current) {
        cardRef.current.style.transform = "";
      }
      if (!effectsEnabledRef.current && primaryBtnRef.current) {
        primaryBtnRef.current.style.setProperty("--btn-tx", "0px");
        primaryBtnRef.current.style.setProperty("--btn-ty", "0px");
      }
    };

    syncCapabilities();
    motionMq.addEventListener("change", syncCapabilities);
    pointerMq.addEventListener("change", syncCapabilities);

    return () => {
      motionMq.removeEventListener("change", syncCapabilities);
      pointerMq.removeEventListener("change", syncCapabilities);
    };
  }, []);

  // GSAP ScrollTrigger: 250vh "git checkout" shared-element transition
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let cancelled = false;
    let countRafId = null;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
      () => {
        const heroEl = heroRef.current;
        const cardStageEl = cardStageRef.current;
        const leftEl = leftColRef.current;
        if (!heroEl || !cardStageEl || !leftEl) return undefined;

        const leftBlocks = Array.from(leftEl.children);
        const statTiles = expStatRefs.current.filter(Boolean);

        // Initial states for transition layers
        gsap.set(gitLogLayerRef.current, { opacity: 0 });
        gsap.set(termStripRef.current, { opacity: 0, y: 24 });
        gsap.set(typedCmdRef.current, { clipPath: "inset(0 100% 0 0)" });
        gsap.set(expStageRef.current, { opacity: 0 });
        gsap.set(expHeadCardRef.current, { opacity: 0, y: 18, scale: 0.96 });
        gsap.set(expRailFillRef.current, { scaleY: 0 });
        gsap.set(statTiles, { opacity: 0, y: 16 });
        gsap.set(glowShiftRef.current, { opacity: 0 });

        let cachedDelta = { x: 0, y: 0, scale: 2.5 };

        const computeDelta = () => {
          const prevTransform = cardStageEl.style.transform;
          cardStageEl.style.transform = "none";
          const rect = cardStageEl.getBoundingClientRect();
          cardStageEl.style.transform = prevTransform;
          cachedDelta = {
            x: window.innerWidth / 2 - (rect.left + rect.width / 2),
            y: window.innerHeight / 2 - (rect.top + rect.height / 2),
            scale:
              Math.max(
                window.innerWidth / Math.max(1, rect.width),
                window.innerHeight / Math.max(1, rect.height)
              ) * 1.15,
          };
        };

        computeDelta();

        const runOneTimeCountUp = () => {
          if (hasCountedRef.current) return;
          hasCountedRef.current = true;
          const start = performance.now();
          const duration = 700;

          const tick = (now) => {
            if (cancelled) return;
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            EXPERIENCE_METRICS.forEach((metric, idx) => {
              const numEl = expStatNumRefs.current[idx];
              if (numEl) {
                numEl.textContent = `${Math.round(metric.value * eased)}${
                  metric.suffix
                }`;
              }
            });
            if (t < 1) {
              countRafId = window.requestAnimationFrame(tick);
            }
          };
          countRafId = window.requestAnimationFrame(tick);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: () => `+=${window.innerHeight * 2.5}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            onRefresh: computeDelta,
            onToggle: ({ isActive }) => {
              heroEl.classList.toggle("is-scrubbing", isActive);
            },
            onUpdate: (self) => {
              if (self.progress >= 0.72) {
                runOneTimeCountUp();
              }
            },
          },
        });

        // Throughout (0 -> 1): glow colour shift + layered parallax
        tl.to(glowShiftRef.current, { opacity: 1, duration: 1 }, 0)
          .to(orbARef.current, { y: -42, duration: 1 }, 0)
          .to(orbBRef.current, { y: -36, duration: 1 }, 0)
          .to(dotGridRef.current, { y: -92, duration: 1 }, 0);

        // Phase 1 (0 -> 0.25): Left text exits with x -60, opacity 0 (no blur);
        // aboutMe.ts card centers and scales 1 -> 1.08
        tl.to(
          leftBlocks,
          {
            x: -60,
            opacity: 0,
            stagger: 0.015,
            duration: 0.23,
          },
          0
        )
          .to(availabilityRef.current, { opacity: 0, duration: 0.14 }, 0)
          .to(
            cardStageEl,
            {
              x: () => cachedDelta.x,
              y: () => cachedDelta.y,
              scale: 1.08,
              duration: 0.25,
            },
            0
          );

        // Phase 2 (0.25 -> 0.55): Terminal strip slides up, reveals "git checkout experience" via clip-path,
        // and code lines cross-fade to git-log lines
        tl.to(termStripRef.current, { y: 0, opacity: 1, duration: 0.07 }, 0.25)
          .to(
            typedCmdRef.current,
            {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.16,
            },
            0.28
          )
          .to(codeLayerRef.current, { opacity: 0, duration: 0.11 }, 0.41)
          .to(gitLogLayerRef.current, { opacity: 1, duration: 0.11 }, 0.44);

        // Phase 3 (0.55 -> 1.0): Card expands to full viewport via transform scale,
        // HEAD -> main commit card appears, timeline line draws (scaleY 0->1),
        // and stat tiles stagger in
        tl.to(
          cardStageEl,
          {
            scale: () => cachedDelta.scale,
            opacity: 0,
            duration: 0.34,
          },
          0.55
        )
          .to(expStageRef.current, { opacity: 1, duration: 0.22 }, 0.6)
          .to(
            expHeadCardRef.current,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.2,
            },
            0.64
          )
          .to(expRailFillRef.current, { scaleY: 1, duration: 0.28 }, 0.68)
          .to(
            statTiles,
            {
              opacity: 1,
              y: 0,
              stagger: 0.04,
              duration: 0.2,
            },
            0.72
          );

        return () => {
          heroEl.classList.remove("is-scrubbing");
          if (countRafId !== null) window.cancelAnimationFrame(countRafId);
        };
      }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      if (countRafId !== null) window.cancelAnimationFrame(countRafId);
      mm.revert();
    };
  }, []);

  const handleHeroPointerMove = useCallback((e) => {
    if (!effectsEnabledRef.current || e.pointerType !== "mouse") return;
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const rect = heroEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    heroEl.style.setProperty("--mx", `${x}px`);
    heroEl.style.setProperty("--my", `${y}px`);

    const cardEl = cardRef.current;
    if (cardEl && rect.width > 0 && rect.height > 0) {
      const nx = (x / rect.width - 0.5) * 2;
      const ny = (y / rect.height - 0.5) * 2;
      const rotateY = Math.max(-6, Math.min(6, nx * 6));
      const rotateX = Math.max(-5, Math.min(5, -ny * 5));
      cardEl.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    }
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    const heroEl = heroRef.current;
    if (heroEl) {
      heroEl.style.setProperty("--mx", "-999px");
      heroEl.style.setProperty("--my", "-999px");
    }
    const cardEl = cardRef.current;
    if (cardEl) {
      cardEl.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    }
  }, []);

  const handlePrimaryMove = useCallback((e) => {
    if (!effectsEnabledRef.current || e.pointerType !== "mouse") return;
    const btn = primaryBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    btn.style.setProperty("--btn-tx", `${(dx * 0.18).toFixed(2)}px`);
    btn.style.setProperty("--btn-ty", `${(dy * 0.3).toFixed(2)}px`);
  }, []);

  const handlePrimaryLeave = useCallback(() => {
    const btn = primaryBtnRef.current;
    if (!btn) return;
    btn.style.setProperty("--btn-tx", "0px");
    btn.style.setProperty("--btn-ty", "0px");
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="hero"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
    >
      {/* Parallax & colour-shifting background layers */}
      <div
        ref={orbARef}
        className="ambient-orb hero-orb-a ambient-orb-drift-a"
        aria-hidden="true"
      />
      <div
        ref={orbBRef}
        className="ambient-orb hero-orb-b ambient-orb-drift-b"
        aria-hidden="true"
      />
      <div ref={glowShiftRef} className="hero-glow-exp" aria-hidden="true" />
      <div className="hero-spotlight" aria-hidden="true" />
      <div ref={dotGridRef} className="hero-dot-grid" aria-hidden="true" />

      <div className="hero-container">
        <div ref={leftColRef} className="hero-content">
          <p className="hero-greeting">
            <span className="hero-greeting-dot" aria-hidden="true">
              ●
            </span>
            <span>Hello, I’m</span>
          </p>

          <h1 className="hero-name" aria-label="Harith K P">
            {NAME_CHARS.map((char, index) => (
              <span key={index} className="hero-char-mask" aria-hidden="true">
                <span
                  className="hero-char"
                  style={{ animationDelay: `${150 + index * 55}ms` }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              </span>
            ))}
          </h1>

          <h2 className="hero-subtitle">
            <span>Full Stack Developer</span>
            <span className="hero-role-caret" aria-hidden="true">
              ▍
            </span>
          </h2>

          <p className="hero-description">
           Full-stack developer (React, TypeScript, Node.js, PostgreSQL) with 1+ year of experience building ERP, HRMS and finance-focused web
applications. Hands-on with double-entry accounting, payroll compliance, multi-step approval workflows, RBAC/MFA and AWS deployment.
          </p>

          <div className="cta-buttons">
            <a
              ref={primaryBtnRef}
              href="#projects"
              className="cta-primary"
              onPointerMove={handlePrimaryMove}
              onPointerLeave={handlePrimaryLeave}
            >
              View my work
            </a>
            <a href="#contact" className="cta-secondary">
              Contact me
            </a>
            <a
              href="/Harith-kp-resume.pdf"
              download
              className="cta-secondary cta-resume"
            >
              <span>Resume</span>
              <span className="cta-ext">.pdf</span>
            </a>
          </div>

          <div className="social-links" aria-label="Social links">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-codecard-aura" aria-hidden="true" />
          <div ref={cardStageRef} className="hero-card-stage">
            <CodeCard
              cardRef={cardRef}
              codeLayerRef={codeLayerRef}
              gitLogLayerRef={gitLogLayerRef}
              termStripRef={termStripRef}
              typedCmdRef={typedCmdRef}
              availabilityRef={availabilityRef}
            />
          </div>
        </div>
      </div>

      {/* Phase 3 Experience Stage Revealed Inside Expanded Card (55–100%) */}
      <div ref={expStageRef} className="hero-exp-stage" aria-hidden="true">
        <div className="hero-exp-inner">
          <div className="hero-exp-left">
            <div className="hero-exp-rail">
              <div ref={expRailFillRef} className="hero-exp-rail-fill" />
            </div>
            <div ref={expHeadCardRef} className="hero-exp-head-card">
              <div className="hero-exp-head-meta">
                <span className="hero-exp-branch">HEAD → main</span>
                <span className="hero-exp-date">Nov 2025 – Present</span>
              </div>
              <p className="hero-exp-role">
                Full Stack Developer <span>@ Design-Pods</span>
              </p>
              <p className="hero-exp-note">
                Building &amp; auditing production ERP, HRM and CRM platforms
                across the GCC and India.
              </p>
            </div>
          </div>

          <div className="hero-exp-stats">
            {EXPERIENCE_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                ref={(el) => {
                  expStatRefs.current[idx] = el;
                }}
                className="hero-exp-stat-tile"
              >
                <span
                  ref={(el) => {
                    expStatNumRefs.current[idx] = el;
                  }}
                  className="hero-exp-stat-val"
                >
                  0{metric.suffix}
                </span>
                <span className="hero-exp-stat-label">{metric.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
