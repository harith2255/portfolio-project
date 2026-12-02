import { useCallback, useRef } from "react";
import { GALLERY_META, SHIPPED_PROJECTS } from "../data/experienceData";
import { useRafScroll } from "../hooks/useRafScroll";
import ProjectCard from "./ProjectCard";

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const ProjectGallery = () => {
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const parallaxRef = useRef(null);
  const progressRef = useRef(null);
  const counterRef = useRef(null);
  const cardRefs = useRef([]);
  const lastActiveRef = useRef(-1);

  const updateGallery = useCallback(() => {
    const pinEl = pinRef.current;
    const trackEl = trackRef.current;
    const parallaxEl = parallaxRef.current;
    const progressEl = progressRef.current;
    const counterEl = counterRef.current;
    const cards = cardRefs.current.filter(Boolean);

    if (!pinEl || !trackEl || cards.length === 0) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      trackEl.style.transform = "";
      if (parallaxEl) parallaxEl.style.transform = "";
      if (progressEl) progressEl.style.transform = "";
      cards.forEach((card) => card.style.setProperty("--k", "1"));
      if (counterEl) {
        counterEl.textContent = `${SHIPPED_PROJECTS.length} / ${SHIPPED_PROJECTS.length}`;
      }
      return;
    }

    const pinRect = pinEl.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const scrollable = pinRect.height - viewportHeight;
    const q = scrollable > 0 ? clamp(-pinRect.top / scrollable, 0, 1) : 0;

    const firstCard = cards[0];
    const lastCard = cards[cards.length - 1];
    const maxShift = Math.max(
      0,
      lastCard.offsetLeft +
        lastCard.offsetWidth +
        firstCard.offsetLeft -
        viewportWidth
    );

    const shift = -q * maxShift;
    trackEl.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`;

    if (parallaxEl) {
      parallaxEl.style.transform = `translate3d(${(shift * 0.22).toFixed(
        2
      )}px, 0, 0)`;
    }

    if (progressEl) {
      progressEl.style.transform = `scaleX(${q.toFixed(4)})`;
    }

    const viewportCenterX = viewportWidth / 2;
    let closestIndex = 0;
    let minDist = Infinity;

    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const dist = Math.abs(cardCenterX - viewportCenterX);
      const k = clamp(1 - dist / (viewportWidth * 0.6), 0, 1);
      card.style.setProperty("--k", k.toFixed(4));

      if (dist < minDist) {
        minDist = dist;
        closestIndex = index;
      }
    });

    if (counterEl && lastActiveRef.current !== closestIndex) {
      lastActiveRef.current = closestIndex;
      counterEl.textContent = `${closestIndex + 1} / ${SHIPPED_PROJECTS.length}`;
    }
  }, []);

  useRafScroll(updateGallery);

  return (
    <div id="shipped-projects" ref={pinRef} className="gallery-pin">
      <div className="gallery-stick">
        <div
          ref={parallaxRef}
          className="gallery-parallax-grid"
          aria-hidden="true"
        />

        <div className="gallery-header">
          <p className="gallery-command">
            <span className="gallery-prompt" aria-hidden="true">
              {GALLERY_META.commandPrefix}
            </span>{" "}
            <span>{GALLERY_META.commandText}</span>
          </p>
          <span
            ref={counterRef}
            className="gallery-counter"
            aria-live="polite"
            aria-label="Current project card"
          >
            1 / {SHIPPED_PROJECTS.length}
          </span>
        </div>

        <div ref={trackRef} className="gallery-track">
          {SHIPPED_PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              setCardRef={(el) => {
                cardRefs.current[index] = el;
              }}
            />
          ))}
        </div>

        <div className="gallery-progress" aria-hidden="true">
          <div ref={progressRef} className="gallery-progress-fill" />
        </div>
      </div>
    </div>
  );
};

export default ProjectGallery;
