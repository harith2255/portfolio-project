import { useCallback, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { motion as Motion, useReducedMotion } from "framer-motion";
import {
  FaArrowRight,
  FaCheck,
  FaCopy,
  FaEnvelope,
  FaFileDownload,
  FaGithub,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPhoneAlt,
} from "react-icons/fa";
import { useRafScroll } from "../hooks/useRafScroll";
import "../styles/contact.css";

const EASE = [0.22, 1, 0.36, 1];
const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const Contact = () => {
  const curtainRef = useRef(null);
  const formCardRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [formStatus, setFormStatus] = useState({
    submitting: false,
    success: false,
    error: false,
    message: "",
  });

  const updateRevealProgress = useCallback(() => {
    const el = curtainRef.current;
    if (!el) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || window.innerWidth <= 900 || window.innerHeight <= 680) {
      el.style.setProperty("--r", "1");
      return;
    }

    const sentinel = document.getElementById("contact");
    if (!sentinel) {
      el.style.setProperty("--r", "1");
      return;
    }

    const sentinelTop = sentinel.getBoundingClientRect().top;
    const vh = window.innerHeight;
    // As the bottom of Education (sentinelTop) moves from bottom of viewport (vh)
    // up toward top of viewport (0), reveal progresses smoothly from 0 -> 1.
    const r = clamp((vh - sentinelTop) / (vh * 0.72), 0, 1);
    el.style.setProperty("--r", r.toFixed(4));
  }, []);

  useRafScroll(updateRevealProgress);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("harithpradeepan@gmail.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = "mailto:harithpradeepan@gmail.com";
    }
  };

  const handleFormGlow = useCallback((event) => {
    const el = formCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--cx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--cy", `${event.clientY - rect.top}px`);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus({
      submitting: true,
      success: false,
      error: false,
      message: "",
    });

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        formData,
        {
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }
      );
      setFormStatus({
        submitting: false,
        success: true,
        error: false,
        message: "Your message has been sent successfully.",
      });
      setFormData({
        name: "",
        email: "",
        message: "",
      });
    } catch {
      setFormStatus({
        submitting: false,
        success: false,
        error: true,
        message: "Failed to send message. Please try again later.",
      });
    }
  };

  return (
    <footer
      ref={curtainRef}
      className="contact-curtain"
      aria-labelledby="contact-heading"
    >
      <div className="section-blueprint" aria-hidden="true" />
      <div className="contact-horizon-glow" aria-hidden="true" />
      <div className="contact-ambient" aria-hidden="true" />

      <div className="contact-inner">
        {/* Left Column: Minimal Bold Statement */}
        <Motion.div
          className="contact-left"
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <span className="contact-availability">
            <span className="contact-avail-dot" aria-hidden="true" />
            <span>Open to opportunities · Thrissur, India</span>
          </span>

          <h2 id="contact-heading" className="contact-display">
            Let&apos;s build
            <br />
            <span className="contact-display-accent">something</span>
            <br />
            meaningful.
          </h2>

          <p className="contact-lead">
            Have an ERP platform, full-stack product, or engineering role in
            mind? Drop a message or reach out directly.
          </p>

          <div className="contact-quick-actions">
            <a
              href="/Harith-kp-resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-resume-link"
            >
              <FaFileDownload aria-hidden="true" />
              <span>Resume PDF</span>
            </a>
          </div>
        </Motion.div>

        {/* Right Column: Profile + Direct Info + Clean Form */}
        <div className="contact-right">
          <div className="contact-profile-card">
            <div className="contact-profile-id">
              <img
                src="/portfolio logo.jpg"
                alt="Harith K P"
                className="contact-avatar"
              />
              <div>
                <p className="contact-profile-name">Harith K P</p>
                <p className="contact-profile-role">
                  Full Stack Developer · MERN &amp; ERP
                </p>
              </div>
            </div>

            <div className="contact-direct-links">
              <button
                type="button"
                className="contact-direct-item"
                onClick={handleCopyEmail}
                title="Copy email address"
              >
                <FaEnvelope aria-hidden="true" />
                <span>harithpradeepan@gmail.com</span>
                {copied ? (
                  <FaCheck className="contact-copy-tag" aria-label="Copied" />
                ) : (
                  <FaCopy aria-hidden="true" />
                )}
              </button>

              <a href="tel:+917736658164" className="contact-direct-item">
                <FaPhoneAlt aria-hidden="true" />
                <span>+91 77366 58164</span>
              </a>
            </div>
          </div>

          <div
            ref={formCardRef}
            className="contact-form-card"
            onPointerMove={handleFormGlow}
          >
            <div className="contact-form-glow" aria-hidden="true" />

            <form className="contact-form-clean" onSubmit={handleSubmit}>
              <div className="contact-input-row">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name..."
                  value={formData.name}
                  required
                  className="contact-field"
                  onChange={handleInputChange}
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Your Email..."
                  value={formData.email}
                  required
                  className="contact-field"
                  onChange={handleInputChange}
                />
              </div>

              <textarea
                name="message"
                placeholder="Tell me about your project or role..."
                value={formData.message}
                required
                className="contact-field contact-textarea"
                onChange={handleInputChange}
              />

              <button
                className="contact-submit"
                type="submit"
                disabled={formStatus.submitting}
              >
                <span>
                  {formStatus.submitting ? "Sending..." : "Send Message"}
                </span>
                <FaArrowRight aria-hidden="true" />
              </button>

              {(formStatus.success || formStatus.error) && (
                <div
                  className={`contact-feedback ${
                    formStatus.success ? "is-success" : "is-error"
                  }`}
                  role="status"
                >
                  {formStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="contact-bottom-bar">
        <div className="contact-bottom-left">
          <span className="contact-location">
            <FaMapMarkerAlt aria-hidden="true" />
            <span>Thrissur, Kerala, India</span>
          </span>

          <div className="contact-socials">
            <a
              href="https://github.com/harith2255"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-social-link"
              aria-label="GitHub"
            >
              <FaGithub aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/harith-kp"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-social-link"
              aria-label="LinkedIn"
            >
              <FaLinkedin aria-hidden="true" />
            </a>
            <a
              href="mailto:harithpradeepan@gmail.com"
              className="contact-social-link"
              aria-label="Email"
            >
              <FaEnvelope aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="contact-copyright">
          &copy; {new Date().getFullYear()} Harith K P · All rights reserved
        </p>
      </div>
    </footer>
  );
};

export default Contact;
