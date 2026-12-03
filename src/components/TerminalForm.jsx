import { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { CONTACT_CONFIG } from "../data/contactData";
import { useTerminalTypewriter } from "../hooks/useTerminalTypewriter";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TerminalForm = ({ isLive }) => {
  const { cmd1Text, showOutput, cmd2Text, ready } = useTerminalTypewriter(
    isLive,
    CONTACT_CONFIG.boot
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [invalidField, setInvalidField] = useState(null);
  const [pushState, setPushState] = useState("idle"); // idle | pushing | pushed
  const [logs, setLogs] = useState([]);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (invalidField === name) {
      setInvalidField(null);
      setErrorMsg("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pushState === "pushing") return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      setInvalidField("name");
      setErrorMsg("error: name is required");
      nameRef.current?.focus();
      return;
    }

    if (!EMAIL_RE.test(trimmedEmail)) {
      setInvalidField("email");
      setErrorMsg("error: a valid email is required");
      emailRef.current?.focus();
      return;
    }

    if (trimmedMessage.length < 10) {
      setInvalidField("message");
      setErrorMsg("error: message needs at least 10 characters");
      messageRef.current?.focus();
      return;
    }

    clearTimers();
    setInvalidField(null);
    setErrorMsg("");
    setLogs([]);
    setPushState("pushing");

    CONTACT_CONFIG.pushLogs.forEach((line, idx) => {
      const id = window.setTimeout(() => {
        setLogs((prev) => [...prev, { text: line, type: "dim" }]);
      }, (idx + 1) * 450);
      timersRef.current.push(id);
    });

    try {
      await Promise.all([
        emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
          formData,
          {
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
          }
        ),
        new Promise((resolve) => {
          const id = window.setTimeout(resolve, 1500);
          timersRef.current.push(id);
        }),
      ]);

      setLogs((prev) => [
        ...prev,
        { text: CONTACT_CONFIG.successLog, type: "success" },
      ]);
      setPushState("pushed");

      const resetId = window.setTimeout(() => {
        setFormData({ name: "", email: "", message: "" });
        setLogs([]);
        setPushState("idle");
      }, 3500);
      timersRef.current.push(resetId);
    } catch {
      clearTimers();
      setLogs((prev) => [
        ...prev,
        { text: CONTACT_CONFIG.errorLog, type: "error" },
      ]);
      setPushState("idle");
    }
  };

  const buttonLabel =
    pushState === "pushing"
      ? CONTACT_CONFIG.pushingLabel
      : pushState === "pushed"
      ? CONTACT_CONFIG.pushedLabel
      : CONTACT_CONFIG.submitLabel;

  return (
    <div className={`term-window ${isLive ? "is-live" : ""}`}>
      <div className="term-titlebar">
        <div className="term-dots" aria-hidden="true">
          <span className="term-dot term-dot-r" />
          <span className="term-dot term-dot-y" />
          <span className="term-dot term-dot-g" />
        </div>
        <span className="term-title">{CONTACT_CONFIG.terminalTitle}</span>
        <span className="term-spacer" aria-hidden="true" />
      </div>

      <div className="term-body">
        <div className="term-boot">
          {cmd1Text && (
            <p className="term-boot-line">
              <span className="term-prompt" aria-hidden="true">
                $
              </span>{" "}
              <span>{cmd1Text}</span>
            </p>
          )}
          {showOutput && (
            <p className="term-boot-output">{CONTACT_CONFIG.boot.output}</p>
          )}
          {cmd2Text && (
            <p className="term-boot-line">
              <span className="term-prompt" aria-hidden="true">
                $
              </span>{" "}
              <span>{cmd2Text}</span>
            </p>
          )}
        </div>

        <form
          className={`term-form ${ready ? "is-ready" : ""}`}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="term-field-row" style={{ "--fi": 0 }}>
            <label htmlFor="contact-name" className="term-label">
              name ›
            </label>
            <input
              ref={nameRef}
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              className={`term-input ${
                invalidField === "name" ? "is-invalid" : ""
              }`}
            />
          </div>

          <div className="term-field-row" style={{ "--fi": 1 }}>
            <label htmlFor="contact-email" className="term-label">
              email ›
            </label>
            <input
              ref={emailRef}
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              className={`term-input ${
                invalidField === "email" ? "is-invalid" : ""
              }`}
            />
          </div>

          <div
            className="term-field-row term-field-row-top"
            style={{ "--fi": 2 }}
          >
            <label htmlFor="contact-message" className="term-label">
              message ›
            </label>
            <textarea
              ref={messageRef}
              id="contact-message"
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              className={`term-input term-textarea ${
                invalidField === "message" ? "is-invalid" : ""
              }`}
            />
          </div>

          <p className="term-error" role="alert">
            {errorMsg}
          </p>

          <button
            type="submit"
            disabled={pushState === "pushing"}
            className={`term-submit ${
              pushState === "pushing" ? "is-pushing" : ""
            }`}
          >
            <span className="term-submit-fill" aria-hidden="true" />
            <span className="term-submit-left">
              <span className="term-submit-prompt" aria-hidden="true">
                $
              </span>{" "}
              <span>{buttonLabel}</span>
            </span>
            <span className="term-submit-enter" aria-hidden="true">
              ↵
            </span>
          </button>

          <div className="term-logs" aria-live="polite">
            {logs.map((entry, idx) => (
              <p key={idx} className={`term-log term-log-${entry.type}`}>
                {entry.text}
              </p>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
};

export default TerminalForm;

