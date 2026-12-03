import { useEffect, useRef, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * StrictMode-safe terminal boot typewriter.
 * Types cmd1 -> pauses 260ms -> shows output -> types cmd2 -> pauses 250ms -> ready.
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
  const [ready, setReady] = useState(() => reducedOnMount);
  const hasStartedRef = useRef(reducedOnMount);

  useEffect(() => {
    if (!isLive || hasStartedRef.current) return undefined;

    if (prefersReducedMotion()) {
      hasStartedRef.current = true;
      setCmd1Text(boot.cmd1);
      setShowOutput(true);
      setCmd2Text(boot.cmd2);
      setReady(true);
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
        }, 24);
        timers.push(intervalId);
      });

    (async () => {
      await wait(450);
      if (cancelled) return;
      await typeText(boot.cmd1, setCmd1Text);
      if (cancelled) return;
      await wait(260);
      if (cancelled) return;
      setShowOutput(true);
      await wait(120);
      if (cancelled) return;
      await typeText(boot.cmd2, setCmd2Text);
      if (cancelled) return;
      await wait(250);
      if (cancelled) return;
      setReady(true);
    })();

    return () => {
      cancelled = true;
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
      if (!ready) {
        hasStartedRef.current = false;
      }
    };
  }, [isLive, boot.cmd1, boot.cmd2, ready]);

  return { cmd1Text, showOutput, cmd2Text, ready };
}

