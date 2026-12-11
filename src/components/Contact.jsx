import { useEffect, useRef, useState } from "react";
import { CONTACT_CONFIG } from "../data/contactData";
import TerminalForm from "./TerminalForm";
import RocketLauncher from "./RocketLauncher";
import HeroMeshCanvas from "./HeroMeshCanvas";
import "../styles/contact.css";

function formatIST() {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

const Contact = ({ contactRef, isCurtainMode, isLive }) => {
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState(() => formatIST());
  const copyTimerRef = useRef(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setIstTime(formatIST());
    }, 30000);

    return () => {
      window.clearInterval(intervalId);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_CONFIG.email);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${CONTACT_CONFIG.email}`;
    }
  };

  return (
    <footer
      ref={contactRef}
      className={`contact-section ${
        isCurtainMode ? "is-curtain" : "is-normal"
      } ${isLive ? "is-live" : ""}`}
      aria-labelledby="contact-heading"
    >
      <div className="contact-bg-glow" aria-hidden="true" />
      <div className="contact-bg-dots" aria-hidden="true" />
      <HeroMeshCanvas />

      <div className="contact-content-wrap">
        <div className="contact-grid">
          {/* Left Column */}
          <div className="contact-left-col">
            <h2
              id="contact-heading"
              className="contact-headline"
              aria-label={CONTACT_CONFIG.headlineAria}
            >
              {CONTACT_CONFIG.headlineLines.map((line, idx) => (
                <span
                  key={line}
                  className="contact-line-mask"
                  aria-hidden="true"
                >
                  <span
                    className={`contact-line-text ${
                      idx === 2 ? "is-accent" : ""
                    }`}
                    style={{ "--li": idx }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            <div
              className="contact-status-row contact-fade-item"
              style={{ "--fi": 0 }}
            >
              <span className="contact-avail-pill">
                <span className="contact-ping-wrap" aria-hidden="true">
                  <span className="contact-ping-ring" />
                  <span className="contact-ping-dot" />
                </span>
                <span>{CONTACT_CONFIG.availability}</span>
              </span>
              <span className="contact-logistics">
                {CONTACT_CONFIG.logistics}
              </span>
            </div>

            <p
              className="contact-lead-text contact-fade-item"
              style={{ "--fi": 1 }}
            >
              {CONTACT_CONFIG.lead}
            </p>

            <div
              className="contact-link-list contact-fade-item"
              style={{ "--fi": 2 }}
            >
              <button
                type="button"
                className="contact-link-row contact-copy-row"
                onClick={handleCopyEmail}
              >
                <span>{CONTACT_CONFIG.email}</span>
                <span className="contact-copy-badge">
                  {copied ? "✓ copied" : "copy ⎘"}
                </span>
              </button>

              {CONTACT_CONFIG.links.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  download={item.download || undefined}
                  className="contact-link-row"
                >
                  <span>{item.label}</span>
                  <span className="contact-link-arrow" aria-hidden="true">
                    {item.arrow}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Right Column */}
          <div className="contact-right-col">
            <TerminalForm isLive={isLive} />
          </div>
        </div>
      </div>

      {/* 3-Zone Editorial Footer */}
      <div className="contact-footer-bar">
        <div className="contact-footer-hem" aria-hidden="true" />

        <div className="contact-footer-left">
          <span className="contact-footer-dot" aria-hidden="true" />
          <span>
            {CONTACT_CONFIG.footer.location}
            {istTime ? ` · ${istTime} IST` : ""}
          </span>
        </div>

        <nav className="contact-footer-nav" aria-label="Footer quick links">
          {CONTACT_CONFIG.footer.quickLinks.map((item) => (
            <a key={item.label} href={item.href} className="contact-footer-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="contact-footer-right">
          <span className="contact-footer-copy">
            {CONTACT_CONFIG.footer.copyright} ·{" "}
            <span className="contact-footer-colophon">
              {CONTACT_CONFIG.footer.colophon}
            </span>
          </span>

          <RocketLauncher />
        </div>
      </div>
    </footer>
  );
};

export default Contact;
