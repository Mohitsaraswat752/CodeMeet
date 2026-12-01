
import { useState } from "react";
import AIInterviewLanding from "./AIInterviewLanding";
import InterviewSetup from "./InterviewSetup";

export default function AIInterviewFlow({ onBack }) {
  const [showSetup, setShowSetup] = useState(false);

  if (showSetup) {
    return <InterviewSetup onBack={() => setShowSetup(false)} />;
  }

  return (
    <AIInterviewLanding
      onBack={onBack}
      onStart={() => setShowSetup(true)}
    />
  );
}
