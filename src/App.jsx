import NavTabs from "./components/NavTabs";
import Hero from "./components/Hero";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Education from "./components/Education";
import Contact from "./components/Contact";
import { useEffect, useState } from "react";
import emailjs from "@emailjs/browser";

function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    emailjs.init(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);
  }, []);

  return (
    <div className={`app ${isLoaded ? "loaded" : ""}`}>
      <NavTabs />

      <Hero />

      <Experience />

      <Projects />

      <Skills />

      <Education />

      <div id="contact" className="contact-sentinel" aria-hidden="true" />

      <Contact />
    </div>
  );
}

export default App;
