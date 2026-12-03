import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CodeCard from "./CodeCard";
import HeroMeshCanvas from "./HeroMeshCanvas";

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
  const beamsRef = useRef(null);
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
  const branchWireRef = useRef(null);
  const branchDotRef = useRef(null);

  const effectsEnabledRef = useRef(false);

  // Pointer capabilities for tilt, spotlight, dot-grid mask & magnetic button
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");

    const syncCapabilities = () => {
      effectsEnabledRef.current = !motionMq.matches && pointerMq.matches;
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

  // GSAP ScrollTrigger: crisp 85vh "git checkout" pin with live wire conduit into #experience
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let cancelled = false;
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
      () => {
        const heroEl = heroRef.current;
        const cardStageEl = cardStageRef.current;
        const leftEl = leftColRef.current;
        if (!heroEl || !cardStageEl || !leftEl) return undefined;

        const leftBlocks = Array.from(leftEl.children);

        // Initial states for transition layers
        gsap.set(gitLogLayerRef.current, { opacity: 0 });
        gsap.set(termStripRef.current, { opacity: 0, y: 18 });
        gsap.set(typedCmdRef.current, { clipPath: "inset(0 100% 0 0)" });
        gsap.set(glowShiftRef.current, { opacity: 0 });
        gsap.set(branchWireRef.current, { scaleY: 0, opacity: 0 });
        gsap.set(branchDotRef.current, { scale: 0, opacity: 0 });

        let cachedDelta = { x: 0, y: 0 };

        const computeDelta = () => {
          const prevTransform = cardStageEl.style.transform;
          cardStageEl.style.transform = "none";
          const rect = cardStageEl.getBoundingClientRect();
          cardStageEl.style.transform = prevTransform;
          cachedDelta = {
            x: window.innerWidth / 2 - (rect.left + rect.width / 2),
            y: window.innerHeight / 2 - (rect.top + rect.height / 2) - 24,
          };
        };

        computeDelta();

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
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
          },
        });

        // Background depth & glow shift across the full transition
        tl.to(glowShiftRef.current, { opacity: 1, duration: 1, ease: "none" }, 0)
          .to(orbARef.current, { y: -32, duration: 1, ease: "none" }, 0)
          .to(orbBRef.current, { y: -24, duration: 1, ease: "none" }, 0)
          .to(dotGridRef.current, { y: -48, duration: 1, ease: "none" }, 0);

        // Phase 1 (0 -> 0.40): Left column softly exits; CodeCard glides cleanly to center
        tl.to(
          leftBlocks,
          {
            x: -40,
            opacity: 0,
            stagger: 0.015,
            duration: 0.3,
          },
          0
        )
          .to(availabilityRef.current, { opacity: 0, duration: 0.2 }, 0)
          .to(
            cardStageEl,
            {
              x: () => cachedDelta.x,
              y: () => cachedDelta.y,
              scale: 1.03,
              duration: 0.4,
            },
            0
          );

        // Phase 2 (0.34 -> 0.82): Terminal strip types "git checkout experience" & morphs to commits
        tl.to(termStripRef.current, { y: 0, opacity: 1, duration: 0.1 }, 0.34)
          .to(
            typedCmdRef.current,
            {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.26,
              ease: "none",
            },
            0.38
          )
          .to(codeLayerRef.current, { opacity: 0, duration: 0.14 }, 0.54)
          .to(gitLogLayerRef.current, { opacity: 1, duration: 0.14 }, 0.58);

        // Phase 3 (0.70 -> 1.0): Luminous commit conduit drops down out of the card to meet #experience
        // Card stays crisp and visible so unpin glides directly into #experience with zero blank void
        tl.to(branchDotRef.current, { scale: 1, opacity: 1, duration: 0.12 }, 0.7)
          .to(
            branchWireRef.current,
            { scaleY: 1, opacity: 1, duration: 0.28, ease: "power2.out" },
            0.72
          );

        return () => {
          heroEl.classList.remove("is-scrubbing");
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
      mm.revert();
    };
  }, []);

  const handleHeroPointerMove = useCallback((e) => {
    if (!effectsEnabledRef.current || e.pointerType !== "mouse") return;
    const heroEl = heroRef.current;
    const cardEl = cardRef.current;
    if (!heroEl || !cardEl) return;

    const rect = heroEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    const rotateY = Math.max(-6, Math.min(6, nx * 6));
    const rotateX = Math.max(-5, Math.min(5, -ny * 5));
    cardEl.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg)`;

    const beamsEl = beamsRef.current;
    if (beamsEl) {
      beamsEl.style.transform = `translate3d(${(-nx * 18).toFixed(
        1
      )}px, ${(-ny * 10).toFixed(1)}px, 0)`;
    }
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    const cardEl = cardRef.current;
    if (cardEl) {
      cardEl.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    }
    const beamsEl = beamsRef.current;
    if (beamsEl) {
      beamsEl.style.transform = "translate3d(0px, 0px, 0)";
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
      <div className="hero-horizon-grid" aria-hidden="true">
        <div className="hero-horizon-plane" />
      </div>
      <div ref={beamsRef} className="hero-studio-beams" aria-hidden="true">
        <div className="hero-beam hero-beam-a" />
        <div className="hero-beam hero-beam-b" />
      </div>
      <HeroMeshCanvas ref={dotGridRef} />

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

      {/* Commit-rail conduit visually bridging Hero checkout directly into #experience */}
      <div className="hero-checkout-conduit" aria-hidden="true">
        <span ref={branchDotRef} className="hero-conduit-dot" />
        <div ref={branchWireRef} className="hero-conduit-wire" />
      </div>
    </section>
  );
};

export default Hero;
