import { useCallback, useEffect, useRef } from "react";
import { useRafScroll } from "../hooks/useRafScroll";
import CodeCard from "./CodeCard";

const NAME_CHARS = "Harith K P".split("");

const SOCIAL_LINKS = [
  { label: "github", href: "https://github.com/harith2255" },
  { label: "linkedin", href: "https://www.linkedin.com/in/harith-kp" },
  { label: "instagram", href: "https://www.instagram.com/__hxrithh__" },
];

const Hero = () => {
  const heroRef = useRef(null);
  const cardRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const effectsEnabledRef = useRef(false);

  const updateHeroParallax = useCallback(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      heroEl.style.setProperty("--hero-py", "0px");
      return;
    }

    const rect = heroEl.getBoundingClientRect();
    const offset = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
    heroEl.style.setProperty("--hero-py", `${(-offset * 52).toFixed(1)}px`);
  }, []);

  useRafScroll(updateHeroParallax);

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
      {/* Live cursor-driven & ambient parallax background layers */}
      <div className="ambient-orb hero-orb-a ambient-orb-drift-a" aria-hidden="true" />
      <div className="ambient-orb hero-orb-b ambient-orb-drift-b" aria-hidden="true" />
      <div className="hero-spotlight" aria-hidden="true" />
      <div className="hero-dot-grid" aria-hidden="true" />

      <div className="hero-container">
        <div className="hero-content">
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
            <span>MERN Stack Developer</span>
            <span className="hero-role-caret" aria-hidden="true">
              ▍
            </span>
          </h2>

          <p className="hero-description">
            Aspiring MERN Stack Developer skilled in building responsive and
            user-friendly web applications using MongoDB, Express.js, React, and
            Node.js. Eager to apply clean coding practices and problem-solving
            skills to deliver scalable solutions in a collaborative environment.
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
          <CodeCard cardRef={cardRef} />
        </div>
      </div>
    </section>
  );
};

export default Hero;
