import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT_CONFIG } from "../data/contactData";

const AUTO_SEQUENCE = ["whoami", "experience", "stack", "availability"];

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildReducedLines() {
  const out = [];
  AUTO_SEQUENCE.forEach((cmd) => {
    out.push({ type: "cmd", text: cmd });
    (CONTACT_CONFIG.cliCommands[cmd] || []).forEach((line) => {
      out.push({ type: "out", text: line });
    });
  });
  out.push({
    type: "success",
    text: "✓ ready — click a command pill or type below",
  });
  return out;
}

const TerminalForm = ({ isLive }) => {
  const [lines, setLines] = useState(() =>
    prefersReducedMotion() ? buildReducedLines() : []
  );
  const [typingCmd, setTypingCmd] = useState("");
  const [activeCmd, setActiveCmd] = useState(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const windowRef = useRef(null);
  const outputRef = useRef(null);
  const inputRef = useRef(null);
  const userInteractedRef = useRef(false);
  const hasPlayedRef = useRef(prefersReducedMotion());
  const timersRef = useRef([]);

  const clearAutoTimers = useCallback(() => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.cancelAnimationFrame(id);
    });
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const el = outputRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [lines, typingCmd]);

  // Automatic sequenced typing + staggered output when section goes live
  useEffect(() => {
    if (!isLive || hasPlayedRef.current || userInteractedRef.current) {
      return undefined;
    }

    if (prefersReducedMotion()) {
      hasPlayedRef.current = true;
      setLines(buildReducedLines());
      return undefined;
    }

    hasPlayedRef.current = true;
    let cancelled = false;
    setIsAutoPlaying(true);

    const wait = (ms) =>
      new Promise((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timersRef.current.push(id);
      });

    const typeCommand = (cmd) =>
      new Promise((resolve) => {
        const start = performance.now();
        const duration = Math.max(240, cmd.length * 36);
        let lastLen = 0;

        const step = (now) => {
          if (cancelled || userInteractedRef.current) {
            resolve();
            return;
          }
          const t = Math.min(1, (now - start) / duration);
          const nextLen = Math.round(t * cmd.length);
          if (nextLen !== lastLen) {
            lastLen = nextLen;
            setTypingCmd(cmd.slice(0, nextLen));
          }
          if (t < 1) {
            const rafId = window.requestAnimationFrame(step);
            timersRef.current.push(rafId);
          } else {
            resolve();
          }
        };

        const rafId = window.requestAnimationFrame(step);
        timersRef.current.push(rafId);
      });

    (async () => {
      await wait(280);
      for (let s = 0; s < AUTO_SEQUENCE.length; s += 1) {
        if (cancelled || userInteractedRef.current) break;
        const cmd = AUTO_SEQUENCE[s];
        setActiveCmd(cmd);
        await typeCommand(cmd);
        if (cancelled || userInteractedRef.current) break;

        await wait(200);
        if (cancelled || userInteractedRef.current) break;

        setTypingCmd("");
        setLines((prev) => [...prev, { type: "cmd", text: cmd }]);

        const outputs = CONTACT_CONFIG.cliCommands[cmd] || [];
        for (let l = 0; l < outputs.length; l += 1) {
          await wait(110);
          if (cancelled || userInteractedRef.current) break;
          setLines((prev) => [...prev, { type: "out", text: outputs[l] }]);
        }

        if (s < AUTO_SEQUENCE.length - 1) {
          await wait(480);
        }
      }

      if (!cancelled && !userInteractedRef.current) {
        await wait(260);
        if (!cancelled && !userInteractedRef.current) {
          setActiveCmd(null);
          setLines((prev) => [
            ...prev,
            {
              type: "success",
              text: "✓ ready — click a command pill or type below",
            },
          ]);
        }
      }
      if (!cancelled) setIsAutoPlaying(false);
    })();

    return () => {
      cancelled = true;
      clearAutoTimers();
    };
  }, [isLive, clearAutoTimers]);

  const runCommand = async (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    // Stop auto-demo cleanly if user takes over
    if (!userInteractedRef.current) {
      userInteractedRef.current = true;
      clearAutoTimers();
      setTypingCmd("");
      setIsAutoPlaying(false);
    }

    setActiveCmd(cmd);
    setCmdHistory((prev) => [cmd, ...prev]);
    setHistoryIdx(-1);
    setInput("");

    if (cmd === "clear") {
      setLines([]);
      return;
    }

    const nextEntries = [{ type: "cmd", text: cmd }];

    if (cmd === "resume") {
      const link = document.createElement("a");
      link.href = "/Harith-kp-resume.pdf";
      link.download = "Harith-kp-resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      nextEntries.push({
        type: "success",
        text: "✓ Downloading Harith-kp-resume.pdf...",
      });
    } else if (cmd === "contact") {
      try {
        await navigator.clipboard.writeText(CONTACT_CONFIG.email);
        nextEntries.push({
          type: "success",
          text: `✓ Copied ${CONTACT_CONFIG.email} to clipboard`,
        });
      } catch {
        nextEntries.push({
          type: "out",
          text: `Email: ${CONTACT_CONFIG.email}`,
        });
      }
    } else if (CONTACT_CONFIG.cliCommands[cmd]) {
      CONTACT_CONFIG.cliCommands[cmd].forEach((line) => {
        nextEntries.push({ type: "out", text: line });
      });
    } else {
      nextEntries.push({
        type: "error",
        text: `command not found: ${cmd}. Try 'help'.`,
      });
    }

    setLines((prev) => [...prev, ...nextEntries]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(cmdHistory.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = CONTACT_CONFIG.cliShortcuts.find((c) => c.startsWith(q));
      if (match) setInput(match);
    }
  };

  const handlePointerGlow = useCallback((e) => {
    if (e.pointerType !== "mouse" || !windowRef.current) return;
    const rect = windowRef.current.getBoundingClientRect();
    windowRef.current.style.setProperty("--tx", `${e.clientX - rect.left}px`);
    windowRef.current.style.setProperty("--ty", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div
      ref={windowRef}
      className={`term-window ${isLive ? "is-live" : ""}`}
      onPointerMove={handlePointerGlow}
    >
      <div className="term-glow" aria-hidden="true" />
      <div className="term-titlebar">
        <div className="term-dots" aria-hidden="true">
          <span className="term-dot term-dot-r" />
          <span className="term-dot term-dot-y" />
          <span className="term-dot term-dot-g" />
        </div>
        <span className="term-title">{CONTACT_CONFIG.terminalTitle}</span>
        <span className={`term-live-badge ${isAutoPlaying ? "is-running" : ""}`}>
          {isAutoPlaying ? "● running" : "● interactive"}
        </span>
      </div>

      <div className="term-body">
        <div
          className="term-presets"
          role="group"
          aria-label="Quick CLI commands"
        >
          {CONTACT_CONFIG.cliShortcuts.map((cmd) => (
            <button
              key={cmd}
              type="button"
              className={`term-preset-chip ${
                activeCmd === cmd ? "is-active-cmd" : ""
              }`}
              onClick={() => {
                runCommand(cmd);
                inputRef.current?.focus();
              }}
            >
              {cmd}
            </button>
          ))}
        </div>

        <div
          ref={outputRef}
          className="cli-output"
          aria-live="polite"
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((entry, idx) => (
            <p key={idx} className={`cli-line cli-line-${entry.type}`}>
              {entry.type === "cmd" ? (
                <>
                  <span className="term-prompt" aria-hidden="true">
                    $
                  </span>{" "}
                  <span className="cli-cmd-text">{entry.text}</span>
                </>
              ) : (
                entry.text
              )}
            </p>
          ))}

          {typingCmd && (
            <p className="cli-line cli-line-cmd">
              <span className="term-prompt" aria-hidden="true">
                $
              </span>{" "}
              <span className="cli-cmd-text">{typingCmd}</span>
              <span className="cli-typing-caret" aria-hidden="true" />
            </p>
          )}
        </div>

        <form className="cli-prompt-row" onSubmit={handleSubmit}>
          <label htmlFor="cli-input" className="term-prompt">
            $
          </label>
          <input
            ref={inputRef}
            id="cli-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type a command (e.g. stack)..."
            autoComplete="off"
            spellCheck={false}
            className="cli-input"
          />
          <button type="submit" className="cli-run-btn" aria-label="Run command">
            ↵
          </button>
        </form>

        <div className="cli-footer-hint">
          <span>↑/↓ history · Tab autocomplete</span>
          <a
            href={`mailto:${CONTACT_CONFIG.email}?subject=Full%20Stack%20Role%20Inquiry`}
            className="cli-mailto-link"
          >
            open mailto ↗
          </a>
        </div>
      </div>
    </div>
  );
};

export default TerminalForm;
