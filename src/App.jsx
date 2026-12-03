import NavTabs from "./components/NavTabs";
import Hero from "./components/Hero";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Education from "./components/Education";
import PageShell from "./components/PageShell";
import ZoomExperience from "./components/ZoomExperience";
import { useDirectTransitions } from "./hooks/useDirectTransitions";
import "./styles/transitions.css";
import { useEffect, useState } from "react";
import emailjs from "@emailjs/browser";

function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useDirectTransitions();

  useEffect(() => {
    setIsLoaded(true);
    emailjs.init(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);
  }, []);

  return (
    <div className={`app ${isLoaded ? "loaded" : ""}`}>
      <PageShell>
        <NavTabs />

        <Hero />

        <Experience />

        <Projects />

        <Skills />

        <Education />
      </PageShell>
      <ZoomExperience />
    </div>
  );
}

export default App;
