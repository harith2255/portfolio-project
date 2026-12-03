import { useRef } from "react";
import { useCurtainProgress } from "../hooks/useCurtainProgress";
import Contact from "./Contact";
import Curtain from "./Curtain";

const PageShell = ({ children }) => {
  const curtainRef = useRef(null);
  const contactRef = useRef(null);

  const { isCurtainMode, isLive } = useCurtainProgress({
    curtainRef,
    contactRef,
  });

  return (
    <>
      <Curtain ref={curtainRef}>{children}</Curtain>

      <Contact
        contactRef={contactRef}
        isCurtainMode={isCurtainMode}
        isLive={isLive}
      />

      <div id="contact" className="contact-end-anchor" aria-hidden="true" />
    </>
  );
};

export default PageShell;

