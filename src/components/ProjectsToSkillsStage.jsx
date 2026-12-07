import { useProjectsToSkillsFlow } from "../hooks/useProjectsToSkillsFlow";

const ProjectsToSkillsStage = ({ children }) => {
  const { gateRef, stageRef, bgRef, frameLayerRef, cardsLayerRef, skillsFlowRef } =
    useProjectsToSkillsFlow();

  return (
    <>
      <div ref={gateRef} className="p2s-flow-gate" aria-hidden="true">
        <div ref={stageRef} className="p2s-sticky-stage">
          <div ref={bgRef} className="p2s-stage-bg" />
          <div ref={frameLayerRef} className="p2s-frame-layer" />
          <div ref={cardsLayerRef} className="p2s-cards-layer" />
        </div>
      </div>

      <div ref={skillsFlowRef} className="p2s-skills-flow">
        {children}
      </div>
    </>
  );
};

export default ProjectsToSkillsStage;
