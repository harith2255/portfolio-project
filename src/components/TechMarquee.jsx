import { SKILLS_CONFIG } from "../data/skillsData";
import TechChip from "./TechChip";

const MarqueeRow = ({ items, reverse = false }) => {
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className="marquee-row">
      <div
        className={`marquee-track ${
          reverse ? "marquee-track-reverse" : "marquee-track-forward"
        }`}
      >
        {repeated.map((chip, idx) => (
          <TechChip key={`${chip.name}-${idx}`} chip={chip} size="lg" />
        ))}
      </div>
    </div>
  );
};

const TechMarquee = () => {
  const { row1, row2 } = SKILLS_CONFIG.marquee;

  return (
    <div className="skills-marquee" aria-hidden="true">
      <MarqueeRow items={row1} />
      <MarqueeRow items={row2} reverse />
    </div>
  );
};

export default TechMarquee;

