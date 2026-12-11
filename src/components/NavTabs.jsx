import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRafScroll } from "../hooks/useRafScroll";

const TABS = [
  { id: "home", label: "home.tsx", href: "#home" },
  { id: "experience", label: "experience.tsx", href: "#experience" },
  { id: "projects", label: "projects.tsx", href: "#projects" },
  { id: "skills", label: "skills.tsx", href: "#skills" },
  { id: "education", label: "education.tsx", href: "#education" },
  { id: "contact", label: "contact.tsx", href: "#contact" },
];

const NavTabs = () => {
  const progressFillRef = useRef(null);
  const canSyncHashRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hashId = window.location.hash.slice(1);
      if (TABS.some((tab) => tab.id === hashId)) return hashId;
    }
    return "home";
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      canSyncHashRef.current = true;
    }, 250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!canSyncHashRef.current || typeof window === "undefined") return;
    const nextHash = `#${activeId}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, [activeId]);

  const updateScrollProgress = useCallback(() => {
    const fillEl = progressFillRef.current;
    if (!fillEl) return;

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const p = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
    fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
  }, []);

  useRafScroll(updateScrollProgress);

  useEffect(() => {
    let rafId = null;

    const updateActiveTab = () => {
      rafId = null;
      const curtainEl = document.querySelector(".curtain-wrapper");
      if (
        curtainEl &&
        curtainEl.getBoundingClientRect().bottom < window.innerHeight * 0.55
      ) {
        setActiveId("contact");
        return;
      }

      const scrollBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (scrollBottom) {
        setActiveId("contact");
        return;
      }

      const gateEl = document.querySelector("[data-hero-exp-gate='active']");
      if (gateEl) {
        const gateEndY = Number(gateEl.dataset.gateEndY || 0);
        if (window.scrollY < gateEndY - 2) {
          return;
        }
      }

      const threshold = Math.max(96, window.innerHeight * 0.4);
      let current = TABS[0].id;

      for (const tab of TABS) {
        const el = document.getElementById(tab.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = tab.id;
        }
      }

      setActiveId(current);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveTab);
    };

    const handleHashChange = () => {
      const hashId = window.location.hash.slice(1);
      if (TABS.some((tab) => tab.id === hashId)) {
        setActiveId(hashId);
      }
      window.requestAnimationFrame(updateActiveTab);
    };

    const handleNavOverride = (event) => {
      if (event.detail && TABS.some((tab) => tab.id === event.detail)) {
        setActiveId(event.detail);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    const handleResizeClose = () => {
      if (window.innerWidth > 768) setMenuOpen(false);
    };

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    updateActiveTab();
    const scrollToInitialHash = () => {
      if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    updateActiveTab();
      const hashId = window.location.hash.slice(1);
      if (!hashId || hashId === "home") return;
      const el = document.getElementById(hashId);
      if (!el) return;

      let y = 0;
      if (hashId === "contact") {
        y = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
      } else if (hashId === "experience" && el.dataset.passY) {
        y = Math.max(0, Number(el.dataset.passY));
      } else if (hashId === "projects") {
        const bridge = el.querySelector(".ep-bridge-wrap") || el;
        y = Math.max(
          0,
          Math.round(bridge.getBoundingClientRect().top + window.scrollY) + 4
        );
      } else if (hashId === "skills") {
        const gate = document.querySelector(".p2s-flow-gate");
        if (gate && gate.offsetHeight > 0) {
          y = Math.max(
            0,
            Math.round(
              gate.getBoundingClientRect().top +
                window.scrollY +
                gate.offsetHeight -
                window.innerHeight
            ) + 4
          );
        } else {
          y = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
        }
      } else {
        y = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
      }

      if (window.__lenis) {
        window.__lenis.scrollTo(y, { immediate: true });
      } else {
        window.scrollTo({ top: y, behavior: "instant" });
      }
      ScrollTrigger.refresh();
    };

    const initialRaf = window.requestAnimationFrame(scrollToInitialHash);
    const initialSyncTimer = window.setTimeout(scrollToInitialHash, 350);
    window.addEventListener("load", scrollToInitialHash, { once: true });

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    window.addEventListener("resize", handleResizeClose, { passive: true });
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("nav:set-active", handleNavOverride);

    return () => {
      window.cancelAnimationFrame(initialRaf);
      window.clearTimeout(initialSyncTimer);
      window.removeEventListener("load", scrollToInitialHash);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("resize", handleResizeClose);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("nav:set-active", handleNavOverride);
    };
  }, []);

  const activeTab = TABS.find((t) => t.id === activeId) || TABS[0];

  const handleClickTab = (event, tab) => {
    event.preventDefault();
    setActiveId(tab.id);
    setMenuOpen(false);

    if (typeof window === "undefined") return;
    if (window.location.hash !== tab.href) {
      window.history.replaceState(null, "", tab.href);
    }

    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = window.__lenis;

    let targetY = 0;
    if (tab.id === "contact") {
      targetY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    } else if (tab.id !== "home") {
      const targetEl = document.getElementById(tab.id);
      if (targetEl) {
        if (tab.id === "experience" && targetEl.dataset.passY) {
          targetY = Math.max(0, Number(targetEl.dataset.passY));
        } else if (tab.id === "projects") {
          const bridge = targetEl.querySelector(".ep-bridge-wrap") || targetEl;
          targetY = Math.max(
            0,
            Math.round(bridge.getBoundingClientRect().top + window.scrollY) + 4
          );
        } else if (tab.id === "skills") {
          const gate = document.querySelector(".p2s-flow-gate");
          if (gate && gate.offsetHeight > 0) {
            targetY = Math.max(
              0,
              Math.round(
                gate.getBoundingClientRect().top +
                  window.scrollY +
                  gate.offsetHeight -
                  window.innerHeight
              ) + 4
            );
          } else {
            const spacer = targetEl.closest(".pin-spacer");
            const anchor = spacer || targetEl;
            targetY = Math.max(
              0,
              anchor.getBoundingClientRect().top + window.scrollY - 46
            );
          }
        } else {
          const spacer = targetEl.closest(".pin-spacer");
          const anchor = spacer || targetEl;
          targetY = Math.max(
            0,
            anchor.getBoundingClientRect().top + window.scrollY - 46
          );
        }
      }
    }

    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(targetY, {
        immediate: reduced,
        duration: reduced ? 0 : 1.0,
      });
    } else {
      window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <nav className="editor-nav" aria-label="Primary navigation">
      {/* Desktop Editor Tabs */}
      <div className="editor-tabs" role="list">
        {TABS.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <a
              key={tab.id}
              href={tab.href}
              role="listitem"
              aria-current={isActive ? "page" : undefined}
              className={`editor-tab ${isActive ? "is-active" : ""}`}
              onClick={(e) => handleClickTab(e, tab)}
            >
              <span className="editor-tab-chevron" aria-hidden="true">
                ›
              </span>
              <span>{tab.label}</span>
            </a>
          );
        })}
      </div>

      {/* Mobile Compact Bar + Smooth Hamburger */}
      <div className="editor-mobile-bar">
        <span className="editor-mobile-active">
          <span className="editor-tab-chevron" aria-hidden="true">
            ›
          </span>
          <span>{activeTab.label}</span>
        </span>

        <button
          type="button"
          className={`editor-hamburger ${menuOpen ? "is-open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="ham-line ham-line-1" aria-hidden="true" />
          <span className="ham-line ham-line-2" aria-hidden="true" />
          <span className="ham-line ham-line-3" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Command-Palette Overlay */}
      <div
        id="mobile-nav-drawer"
        className={`editor-mobile-drawer ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="editor-mobile-header" aria-hidden="true">
          <span className="editor-mobile-path">~/portfolio/routes</span>
          <span className="editor-mobile-hint">select file</span>
        </div>

        <div className="editor-mobile-list">
          {TABS.map((tab, idx) => {
            const isActive = activeId === tab.id;
            const indexLabel = String(idx + 1).padStart(2, "0");
            return (
              <a
                key={tab.id}
                href={tab.href}
                tabIndex={menuOpen ? 0 : -1}
                style={{ "--mi": idx }}
                aria-current={isActive ? "page" : undefined}
                className={`editor-mobile-link ${isActive ? "is-active" : ""}`}
                onClick={(e) => handleClickTab(e, tab)}
              >
                <span className="editor-mobile-index" aria-hidden="true">
                  {indexLabel}
                </span>
                <span className="editor-tab-chevron" aria-hidden="true">
                  ›
                </span>
                <span className="editor-mobile-label">{tab.label}</span>
                <span className="editor-mobile-tag" aria-hidden="true">
                  {isActive ? "active" : `#${tab.id}`}
                </span>
              </a>
            );
          })}
        </div>

        <div className="editor-mobile-footer" aria-hidden="true">
          <span className="editor-mobile-status">
            <span className="editor-mobile-dot" />
            Available for full-stack roles
          </span>
          <span className="editor-mobile-esc">tap to jump</span>
        </div>
      </div>

      <div className="nav-scroll-progress" aria-hidden="true">
        <div ref={progressFillRef} className="nav-scroll-progress-fill" />
      </div>
    </nav>
  );
};

export default NavTabs;
