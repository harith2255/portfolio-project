import { CONTACT_CONFIG } from "../data/contactData";
import TerminalForm from "./TerminalForm";
import "../styles/contact.css";

const Contact = ({ contactRef, isCurtainMode, isLive }) => {
  const handleBackToTop = () => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    });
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

            <p className="contact-lead-text contact-fade-item" style={{ "--fi": 0 }}>
              {CONTACT_CONFIG.lead}
            </p>

            <div className="contact-fade-item" style={{ "--fi": 1 }}>
              <span className="contact-avail-pill">
                <span className="contact-ping-wrap" aria-hidden="true">
                  <span className="contact-ping-ring" />
                  <span className="contact-ping-dot" />
                </span>
                <span>{CONTACT_CONFIG.availability}</span>
              </span>
            </div>

            <div
              className="contact-link-list contact-fade-item"
              style={{ "--fi": 2 }}
            >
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

      <div className="contact-footer-bar">
        <span>{CONTACT_CONFIG.footer.copyright}</span>
        <button
          type="button"
          className="contact-back-top"
          onClick={handleBackToTop}
        >
          {CONTACT_CONFIG.footer.backToTop}
        </button>
      </div>
    </footer>
  );
};

export default Contact;
