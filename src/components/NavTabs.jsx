import { useCallback, useEffect, useRef, useState } from "react";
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
  const [activeId, setActiveId] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hashId = window.location.hash.slice(1);
      if (TABS.some((tab) => tab.id === hashId)) return hashId;
    }
    return "home";
  });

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

    updateActiveTab();
    const initialSyncTimer = window.setTimeout(updateActiveTab, 120);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.clearTimeout(initialSyncTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return (
    <nav className="editor-nav" aria-label="Primary navigation">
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
              onClick={() => setActiveId(tab.id)}
            >
              <span className="editor-tab-chevron" aria-hidden="true">
                ›
              </span>
              <span>{tab.label}</span>
            </a>
          );
        })}
      </div>
      <div className="nav-scroll-progress" aria-hidden="true">
        <div ref={progressFillRef} className="nav-scroll-progress-fill" />
      </div>
    </nav>
  );
};

export default NavTabs;
