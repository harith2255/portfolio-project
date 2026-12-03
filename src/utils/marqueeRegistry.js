/**
 * Shared registry so the Skills -> Education Rewind timeline can smoothly
 * tween the marquee GSAP instances' timeScale without React re-renders.
 */
export const marqueeController = {
  tweens: [],
  rows: [],
};

