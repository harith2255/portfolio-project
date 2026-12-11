import { useCallback, useEffect, useRef } from "react";
import CodeCard from "./CodeCard";
import HeroMeshCanvas from "./HeroMeshCanvas";

const NAME_CHARS = "Harith K P".split("");

const SOCIAL_LINKS = [
  { label: "github", href: "https://github.com/harith2255" },
  { label: "linkedin", href: "https://www.linkedin.com/in/harith-kp" },
  { label: "instagram", href: "https://www.instagram.com/__hxrithh__" },
];

const Hero = () => {
  const heroRef = useRef(null);
  const beamsRef = useRef(null);
  const leftColRef = useRef(null);
  const primaryBtnRef = useRef(null);

  const cardTiltRef = useRef(null);
  const cardRef = useRef(null);

  const effectsEnabledRef = useRef(false);

  // Pointer capabilities for tilt, beams & magnetic button
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");

    const syncCapabilities = () => {
      effectsEnabledRef.current = !motionMq.matches && pointerMq.matches;
      if (!effectsEnabledRef.current && cardTiltRef.current) {
        cardTiltRef.current.style.transform = "";
      }
      if (!effectsEnabledRef.current && beamsRef.current) {
        beamsRef.current.style.translate = "";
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

  const handleHeroPointerMove = useCallback((e) => {
    if (!effectsEnabledRef.current || e.pointerType !== "mouse") return;
    const heroEl = heroRef.current;
    const tiltEl = cardTiltRef.current;
    if (!heroEl) return;

    const rect = heroEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;

    if (tiltEl) {
      if (Number(heroEl.dataset.gateProgress || 0) > 0.002) {
        if (tiltEl.style.transform) tiltEl.style.transform = "";
      } else {
        const rotateY = Math.max(-6, Math.min(6, nx * 6));
        const rotateX = Math.max(-5, Math.min(5, -ny * 5));
        tiltEl.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(
          2
        )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }
    }

    const beamsEl = beamsRef.current;
    if (beamsEl) {
      beamsEl.style.translate = `${(-nx * 18).toFixed(1)}px ${(-ny * 10).toFixed(
        1
      )}px`;
    }
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    const tiltEl = cardTiltRef.current;
    if (tiltEl) {
      tiltEl.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    }
    const beamsEl = beamsRef.current;
    if (beamsEl) {
      beamsEl.style.translate = "0px 0px";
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
      {/* Background depth layers */}
      <div
        className="ambient-orb hero-orb-a ambient-orb-drift-a"
        aria-hidden="true"
      />
      <div
        className="ambient-orb hero-orb-b ambient-orb-drift-b"
        aria-hidden="true"
      />
      <div className="hero-horizon-grid" aria-hidden="true">
        <div className="hero-horizon-plane" />
      </div>
      <div ref={beamsRef} className="hero-studio-beams" aria-hidden="true">
        <div className="hero-beam hero-beam-a" />
        <div className="hero-beam hero-beam-b" />
      </div>
      <HeroMeshCanvas />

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
              onClick={(e) => {
                e.preventDefault();
                window.history.replaceState(null, "", "#projects");
                window.dispatchEvent(
                  new CustomEvent("nav:set-active", { detail: "projects" })
                );
                const el = document.getElementById("projects");
                const bridge = el?.querySelector(".ep-bridge-wrap") || el;
                if (!bridge) return;
                const y = Math.max(
                  0,
                  Math.round(bridge.getBoundingClientRect().top + window.scrollY) + 4
                );
                if (window.__lenis) {
                  window.__lenis.scrollTo(y);
                } else {
                  window.scrollTo({ top: y, behavior: "smooth" });
                }
              }}
            >
              View my work
            </a>
            <a href="#contact" className="cta-secondary">
              Contact me
            </a>
            <a
              href="/Harith-KP-Resume.pdf"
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
          <div className="hero-card-stage">
            <CodeCard cardTiltRef={cardTiltRef} cardRef={cardRef} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
