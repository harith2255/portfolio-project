import { useEffect, useState } from "react";

const TABS = [
  { id: "home", label: "home.tsx", href: "#home" },
  { id: "experience", label: "experience.tsx", href: "#experience" },
  { id: "skills", label: "skills.tsx", href: "#skills" },
  { id: "education", label: "education.tsx", href: "#education" },
  { id: "projects", label: "projects.tsx", href: "#projects" },
  { id: "contact", label: "contact.tsx", href: "#contact" },
];

const NavTabs = () => {
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    let rafId = null;

    const updateActiveTab = () => {
      rafId = null;
      const scrollBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (scrollBottom) {
        setActiveId("contact");
        return;
      }

      const threshold = window.innerHeight * 0.4;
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

    updateActiveTab();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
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
    </nav>
  );
};

export default NavTabs;

