import { useEffect, useMemo, useState } from "react";

/**
 * Checks whether the user prefers reduced motion.
 */
function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * StrictMode-safe typewriter hook for tokenized code lines.
 * Renders immediately when prefers-reduced-motion is enabled.
 */
export function useTypewriter(
  lines,
  {
    startDelay = 650,
    charsPerTick = 3,
    intervalMs = 16,
    saveDelay = 500,
  } = {}
) {
  const lineLengths = useMemo(
    () =>
      lines.map((tokens) =>
        tokens.reduce((sum, token) => sum + token.text.length, 0)
      ),
    [lines]
  );

  const totalChars = useMemo(
    () => lineLengths.reduce((sum, len) => sum + len, 0),
    [lineLengths]
  );

  const [typedChars, setTypedChars] = useState(() =>
    prefersReducedMotion() ? totalChars : 0
  );
  const [isSaved, setIsSaved] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setTypedChars(totalChars);
      setIsSaved(true);
      return undefined;
    }

    setTypedChars(0);
    setIsSaved(false);

    let intervalId = null;
    let saveTimerId = null;

    const startTimerId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setTypedChars((prev) => {
          const next = Math.min(prev + charsPerTick, totalChars);
          if (next >= totalChars) {
            if (intervalId !== null) {
              window.clearInterval(intervalId);
              intervalId = null;
            }
            if (saveTimerId === null) {
              saveTimerId = window.setTimeout(() => {
                setIsSaved(true);
              }, saveDelay);
            }
          }
          return next;
        });
      }, intervalMs);
    }, startDelay);

    return () => {
      window.clearTimeout(startTimerId);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (saveTimerId !== null) window.clearTimeout(saveTimerId);
    };
  }, [totalChars, startDelay, charsPerTick, intervalMs, saveDelay]);

  const isDone = typedChars >= totalChars;

  // Compute current 1-indexed line & column and sliced visible lines
  const { visibleLines, line, col } = useMemo(() => {
    let remaining = typedChars;
    const sliced = [];
    let activeLine = 1;
    let activeCol = 1;

    for (let i = 0; i < lines.length; i += 1) {
      const tokens = lines[i];
      const lineLen = lineLengths[i];

      if (remaining <= 0 && i > 0) {
        break;
      }

      if (remaining >= lineLen) {
        sliced.push(tokens);
        remaining -= lineLen;
        activeLine = i + 1;
        activeCol = lineLen + 1;
      } else {
        const partialTokens = [];
        let leftOnLine = remaining;
        for (const token of tokens) {
          if (leftOnLine <= 0) break;
          if (leftOnLine >= token.text.length) {
            partialTokens.push(token);
            leftOnLine -= token.text.length;
          } else {
            partialTokens.push({
              text: token.text.slice(0, leftOnLine),
              type: token.type,
            });
            leftOnLine = 0;
          }
        }
        sliced.push(partialTokens);
        activeLine = i + 1;
        activeCol = remaining + 1;
        remaining = 0;
      }
    }

    return {
      visibleLines: sliced.length > 0 ? sliced : [[]],
      line: activeLine,
      col: activeCol,
    };
  }, [lines, lineLengths, typedChars]);

  return {
    visibleLines,
    line,
    col,
    isDone,
    isSaved,
  };
}

