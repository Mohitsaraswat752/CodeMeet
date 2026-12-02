import Reveal from "./Reveal";

const features = [
  { type: "editor", title: "One editor. Two brains.", text: "Code together in real time. Your cursors are already friends.", size: "feature-large" },
  { type: "calls", title: "Face time, minus the commute.", text: "Video and audio live right beside your code.", size: "feature-tall" },
  { type: "board", title: "Draw the thing.", text: "Sketch the flow before the flow gets complicated.", size: "feature-wide" },
  { type: "rooms", title: "A room for this project.", text: "Keep the people and ideas in one tidy place.", size: "feature-small" },
];

function MiniScene({ type }) {
  if (type === "editor") return <div className="mini-editor"><span className="mini-line"><i/> const <b>idea</b> = <em>"ship it"</em></span><span className="mini-line"><i/> pairWith(<b>friend</b>);</span><span className="mini-editor-cursor">maya</span></div>;
  if (type === "calls") return <div className="mini-call-grid"><span className="mini-person person-a">J</span><span className="mini-person person-b">M</span><span className="mini-call-pill"><i/> connected</span></div>;
  if (type === "board") return <div className="mini-board"><span className="board-node node-a">idea</span><span className="board-node node-b">✨</span><span className="board-node node-c">done!</span><svg viewBox="0 0 240 80" aria-hidden="true"><path d="M38 38 C68 5 91 67 127 39 S176 15 205 40" /></svg></div>;
  return <div className="mini-rooms"><span className="room-row room-current"><i/> weekend-build <b>3</b></span><span className="room-row"><i/> bug-hunt <b>2</b></span><span className="room-row"><i/> coffee-chat <b>1</b></span></div>;
}

export default function Features() {
  return <section className="features-section" id="features"><div className="section-shell">
    <Reveal className="section-heading"><span className="section-kicker">YOUR WHOLE DEV BRAIN, IN ONE TAB</span><h2>Less tab juggling.<br/><em>More “aha!”</em></h2><p>Everything you need to get unstuck together. Even the whiteboard markers.</p></Reveal>
    <div className="feature-grid">{features.map((feature, index) => <Reveal key={feature.type} delay={index * 70} className={feature.size}><article className={`feature-card ${feature.size}`}><div className="feature-number">0{index + 1} <span>✳</span></div><MiniScene type={feature.type}/><h3>{feature.title}</h3><p>{feature.text}</p></article></Reveal>)}</div>
  </div></section>;
}
