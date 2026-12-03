import { useEffect, useRef, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * StrictMode-safe terminal boot typewriter.
 * Runs quickly (~650ms) and keeps form inputs immediately usable.
 */
export function useTerminalTypewriter(isLive, boot) {
  const reducedOnMount = prefersReducedMotion();
  const [cmd1Text, setCmd1Text] = useState(() =>
    reducedOnMount ? boot.cmd1 : ""
  );
  const [showOutput, setShowOutput] = useState(() => reducedOnMount);
  const [cmd2Text, setCmd2Text] = useState(() =>
    reducedOnMount ? boot.cmd2 : ""
  );
  const hasStartedRef = useRef(reducedOnMount);

  useEffect(() => {
    if (!isLive || hasStartedRef.current) return undefined;

    if (prefersReducedMotion()) {
      hasStartedRef.current = true;
      setCmd1Text(boot.cmd1);
      setShowOutput(true);
      setCmd2Text(boot.cmd2);
      return undefined;
    }

    hasStartedRef.current = true;
    let cancelled = false;
    const timers = [];

    const wait = (ms) =>
      new Promise((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const typeText = (fullText, setter) =>
      new Promise((resolve) => {
        let index = 0;
        const intervalId = window.setInterval(() => {
          if (cancelled) {
            window.clearInterval(intervalId);
            return;
          }
          index += 1;
          setter(fullText.slice(0, index));
          if (index >= fullText.length) {
            window.clearInterval(intervalId);
            resolve();
          }
        }, 14);
        timers.push(intervalId);
      });

    (async () => {
      await wait(120);
      if (cancelled) return;
      await typeText(boot.cmd1, setCmd1Text);
      if (cancelled) return;
      await wait(120);
      if (cancelled) return;
      setShowOutput(true);
      await wait(80);
      if (cancelled) return;
      await typeText(boot.cmd2, setCmd2Text);
    })();

    return () => {
      cancelled = true;
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, [isLive, boot.cmd1, boot.cmd2]);

  return { cmd1Text, showOutput, cmd2Text, ready: true };
}
