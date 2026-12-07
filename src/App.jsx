import NavTabs from "./components/NavTabs";
import Hero from "./components/Hero";
import Experience from "./components/Experience";
import HeroExperienceGate from "./components/HeroExperienceGate";
import Projects from "./components/Projects";
import ProjectsToSkillsStage from "./components/ProjectsToSkillsStage";
import Skills from "./components/Skills";
import Education from "./components/Education";
import PageShell from "./components/PageShell";
import { useDirectTransitions } from "./hooks/useDirectTransitions";
import { useLenis } from "./hooks/useLenis";
import "./styles/transitions.css";
import { useEffect, useState } from "react";

function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useLenis();
  useDirectTransitions();

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className={`app ${isLoaded ? "loaded" : ""}`}>
      <PageShell>
        <NavTabs />

        <HeroExperienceGate
          hero={<Hero />}
          experience={<Experience />}
        />

        <Projects />

        <ProjectsToSkillsStage>
          <Skills />
        </ProjectsToSkillsStage>

        <Education />
      </PageShell>
    </div>
  );
}

export default App;
