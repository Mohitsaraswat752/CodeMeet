import { useState } from "react";
import Reveal from "./Reveal";
import Mascot from "./Mascot";

const confetti = ["✳", "✦", "·", "✺", "✧", "•", "✳", "✦"];
const magnetize = (event) => {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mag-x", `${(event.clientX - bounds.left - bounds.width / 2) * 0.12}px`);
  event.currentTarget.style.setProperty("--mag-y", `${(event.clientY - bounds.top - bounds.height / 2) * 0.12}px`);
};
const releaseMagnet = (event) => {
  event.currentTarget.style.setProperty("--mag-x", "0px");
  event.currentTarget.style.setProperty("--mag-y", "0px");
};

export default function FinalCTA({ onGetStarted }) {
  const [party, setParty] = useState(false);
  const start = () => { setParty(true); window.setTimeout(() => onGetStarted?.(), 420); window.setTimeout(() => setParty(false), 1200); };
  return <section className="final-cta-section"><Reveal className="final-cta-card"><span className="section-kicker">OKAY, YOUR TURN</span><h2>Good things happen<br/>when we <em>build together.</em></h2><p>Bring a friend. Bring a half-finished idea. We’ve got the room.</p><button type="button" className="primary-cta magnetic-button" onPointerMove={magnetize} onPointerLeave={releaseMagnet} onClick={start}>Start collaborating <span aria-hidden="true">↗</span></button>{party && <div className="confetti-burst" aria-hidden="true">{confetti.map((piece, index) => <i style={{ "--x": `${(index - 3.5) * 28}px`, "--y": `${-65 - (index % 3) * 20}px`, "--piece": index }} key={`${piece}-${index}`}>{piece}</i>)}</div>}<div className="final-mascot"><Mascot /></div></Reveal></section>;
}
