import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Mascot from "./Mascot";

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

const sourceCode = [
  [<><span className="code-purple">import</span> {" { "}<span className="code-blue">goodIdeas</span>{" } "}<span className="code-purple">from</span> <span className="code-green">'lateNightCoding'</span>;</>],
  [<> </>],
  [<><span className="code-purple">const</span> room = <span className="code-yellow">createRoom</span>(<span className="code-green">"the-big-idea"</span>);</>],
  [<>room.<span className="code-blue">invite</span>(<span className="code-green">"Maya"</span>);</>],
  [<>room.<span className="code-blue">share</span>(goodIdeas);</>],
  [<><span className="code-purple">await</span> room.<span className="code-yellow">makeSomethingGreat</span>();</>],
  [<><span className="code-comment">// turns out, two brains really are better</span></>],
];

export default function Hero({ onGetStarted }) {
  const [typed, setTyped] = useState(0);
  const [waving, setWaving] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setTyped((value) => value >= sourceCode.length ? 0 : value + 1), 1300);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="landing-hero" id="top">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> YOUR TAB FOR BUILDING TOGETHER</span>
        <h1><span className="headline-line"><i>Better code.</i></span><span className="headline-line"><i>Better company.</i></span><span className="headline-line"><i>Built <em>together.</em></i></span></h1>
        <p className="hero-description">Pair up, talk it through, draw the weird diagram. Your next good idea called dibs on this room.</p>
        <div className="hero-actions">
          <button className="primary-cta magnetic-button" type="button" onPointerMove={magnetize} onPointerLeave={releaseMagnet} onClick={onGetStarted}>Start collaborating <span aria-hidden="true">↗</span></button>
          <div className="interview-cta-wrap"><Link className="secondary-cta" to="/ai-interview">Try AI Interviewer <span aria-hidden="true">↗</span></Link><small>Sign in to start your personalized practice session.</small></div>
        </div>
      </div>

      <div className="hero-visual" aria-label="Live CodeMeet editor preview">
        <div className="retro-window code-window">
          <div className="window-bar"><div className="window-dots"><i/><i/><i/></div><span className="window-title">late-night-ideas.jsx</span><span className="live-indicator"><i/> ROOM LIVE</span></div>
          <div className="editor-toolbar"><span>⌘ K</span><span>main · javascript</span><span className="toolbar-avatars"><i>J</i><i>M</i><b>2 here</b></span></div>
          <div className="code-content" aria-live="polite">{sourceCode.map(([line], index) => <div className={`code-line${index === typed - 1 ? " highlighted" : ""}`} key={index}><b>{String(index + 1).padStart(2, "0")}</b><code>{index < typed ? line : <span className="code-ghost">{index === typed ? "▍" : " "}</span>}</code></div>)}</div>
          <span className="multiplayer-cursor cursor-maya"><i/>Maya</span><span className="multiplayer-cursor cursor-jules"><i/>Jules</span>
          <div className="chat-bubble"><span>💬</span> wait... this actually works</div>
          <div className="voice-chip"><span className="voice-avatar">M</span><span><b>Maya</b><small>talking through the bug</small></span><span className="call-wave"><i/><i/><i/><i/><i/></span></div>
          <div className="window-status"><span><i/> Jules is editing</span><span>Saved just now · blessed</span></div>
          <button className={`mascot-float${waving ? " mascot-wave" : ""}`} onClick={() => { setWaving(true); window.setTimeout(() => setWaving(false), 800); }} aria-label="Make the CodeMeet raccoon wave" type="button"><Mascot /></button>
        </div>
        <div className="window-caption"><span>Made for the “quick call?” that fixes everything.</span><span className="caption-pixel">[ press play in your brain ]</span></div>
      </div>
    </section>
  );
}
