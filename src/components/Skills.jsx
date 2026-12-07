import { useRef } from "react";
import { SKILLS_CONFIG } from "../data/skillsData";
import { useLayerStepper } from "../hooks/useLayerStepper";
import Connector from "./Connector";
import DeviconSprite from "./DeviconSprite";
import FallingLetters from "./FallingLetters";
import LayerCard from "./LayerCard";
import TechChip from "./TechChip";
import TechMarquee from "./TechMarquee";

const Skills = () => {
  const pinRef = useRef(null);
  const stickRef = useRef(null);
  const progressFillRef = useRef(null);
  const cardRefs = useRef({});

  const { header, order, descriptions, layers } = SKILLS_CONFIG;

  const { hasEntered, activeLayer } = useLayerStepper({
    pinRef,
    stickRef,
    progressFillRef,
    cardRefs,
    order,
  });

  const stepIndex = order.indexOf(activeLayer);
  const progressLabel =
    activeLayer === "all"
      ? "all layers"
      : `${activeLayer} · ${stepIndex + 1}/${order.length}`;

  const isCloudActive = activeLayer === "cloud";
  const isAll = activeLayer === "all";

  return (
    <section
      id="skills"
      className="skills-section"
      data-active-layer={activeLayer}
      data-flow="skills-root"
    >
      <DeviconSprite />
      <div className="section-blueprint" aria-hidden="true" />
      <div className="ambient-orb skills-active-aura" aria-hidden="true" />

      <div className="skills-container">
        <div ref={pinRef} className="skills-pin">
          <div
            ref={stickRef}
            className={`skills-stick ${hasEntered ? "has-entered" : ""}`}
          >
            {/* Header Row */}
            <div className="skills-header">
              <div>
                <h2
                  className="skills-title"
                  data-flow="skills-heading"
                  aria-label={header.title}
                >
                  <FallingLetters text={header.title} />
                </h2>
                <p className="skills-subtitle" data-flow="skills-copy">
                  {header.subtitle}
                </p>
              </div>
              <div className="skills-progress-readout" aria-hidden="true">
                <span className="skills-progress-label">{progressLabel}</span>
                <div className="skills-progress-track">
                  <div
                    ref={progressFillRef}
                    className="skills-progress-fill"
                  />
                </div>
              </div>
            </div>

            {/* Active Layer Description */}
            <p key={activeLayer} className="skills-layer-desc">
              {descriptions[activeLayer]}
            </p>

            {/* System Architecture Diagram */}
            <div className="skills-diagram">
              <LayerCard
                layer={layers.frontend}
                entranceIndex={0}
                isActive={activeLayer === "frontend"}
                isDimmed={!isAll && activeLayer !== "frontend"}
                setCardRef={(el) => {
                  cardRefs.current.frontend = el;
                }}
              />

              <Connector offsetSeconds={0} />

              <div
                ref={(el) => {
                  cardRefs.current.cloud = el;
                }}
                data-flow="skills-aws"
                className={[
                  "aws-frame",
                  isCloudActive ? "is-active" : "",
                  !isAll &&
                  !isCloudActive &&
                  activeLayer !== "backend" &&
                  activeLayer !== "database"
                    ? "is-dimmed"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="aws-frame-header">
                  <span className="aws-badge">
                    <svg className="aws-badge-icon" aria-hidden="true">
                      <use href={`#icon-${layers.cloud.icon}`} />
                    </svg>
                    <span>{layers.cloud.label}</span>
                  </span>
                  <div className="aws-chips">
                    {layers.cloud.chips.map((chip, idx) => (
                      <TechChip key={chip.name} chip={chip} index={idx} />
                    ))}
                  </div>
                </div>

                <div className="aws-inner-grid">
                  <LayerCard
                    layer={layers.backend}
                    entranceIndex={1}
                    isActive={activeLayer === "backend"}
                    isDimmed={
                      !isAll && !isCloudActive && activeLayer !== "backend"
                    }
                    setCardRef={(el) => {
                      cardRefs.current.backend = el;
                    }}
                  />

                  <Connector offsetSeconds={0.5} />

                  <LayerCard
                    layer={layers.database}
                    entranceIndex={2}
                    isActive={activeLayer === "database"}
                    isDimmed={
                      !isAll && !isCloudActive && activeLayer !== "database"
                    }
                    setCardRef={(el) => {
                      cardRefs.current.database = el;
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Full-width Tools Card */}
            <LayerCard
              layer={layers.tools}
              variant="wide"
              entranceIndex={3}
              isActive={activeLayer === "tools"}
              isDimmed={!isAll && activeLayer !== "tools"}
              setCardRef={(el) => {
                cardRefs.current.tools = el;
              }}
            />
          </div>
        </div>
      </div>

      {/* Marquee outside the pin */}
      <TechMarquee />
    </section>
  );
};

export default Skills;
