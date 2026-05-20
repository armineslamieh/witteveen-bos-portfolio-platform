import { useEffect, useState } from "react";
import PhaseStatusBar from "../components/common/PhaseStatusBar";
import axios from "axios";

const ProposalPage = ({ projectId }: { projectId: string }) => {
  const [currentPhase, setCurrentPhase] = useState<string>("PROPOSAL");

  useEffect(() => {
    axios.get(`/api/project/${projectId}/phase`)
      .then(res => setCurrentPhase(res.data.phase))
      .catch(err => console.error(err));
  }, [projectId]);

  const phases = ["NEW_REQUEST", "PROPOSAL", "EXECUTION", "EVALUATION"];
  const steps = phases.map(phase => ({
    label: phase.replace("_", " "),
    status: phase === currentPhase ? "active"
           : phases.indexOf(phase) < phases.indexOf(currentPhase) ? "completed"
           : "inactive"
  }));

  return (
    <div className="flex justify-center mt-16">
      <div className="w-full max-w-5xl">
        <PhaseStatusBar steps={steps} />
      </div>
    </div>
  );
};

export default ProposalPage;