import { EXPERIENCE_HEADER } from "../data/experienceData";
import ProjectGallery from "./ProjectGallery";
import Timeline from "./Timeline";

const Experience = () => {
  return (
    <section id="experience" className="experience-section">
      <div className="experience-container">
        <header className="experience-header">
          <h2 className="experience-title">{EXPERIENCE_HEADER.title}</h2>
          <p className="experience-subtitle">{EXPERIENCE_HEADER.subtitle}</p>
        </header>

        <Timeline />
      </div>

      <ProjectGallery />
    </section>
  );
};

export default Experience;

