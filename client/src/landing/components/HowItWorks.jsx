import Reveal from "./Reveal";

const steps = [
  ["01", "Make a room", "One click and you’ve got a cozy little corner for the project.", "▧"],
  ["02", "Pull up a pal", "Send the link. They’re in before you can say “can you hear me?”", "↗"],
  ["03", "Make the thing", "Code, sketch, chat, repeat. You’re in sync now.", "✳"],
];

export default function HowItWorks() {
  return <section className="how-section" id="how-it-works"><div className="section-shell">
    <Reveal className="section-heading how-heading"><span className="section-kicker">NO MANUAL REQUIRED</span><h2>Three steps to <em>flow state.</em></h2><p>Turns out working together can be the easy part.</p></Reveal>
    <div className="steps-grid">{steps.map(([number, title, text, icon], index) => <Reveal key={number} delay={index * 100}><article className="step-card"><div className="step-top"><span className="step-number">{number}</span>{index < 2 && <span className="step-connector" aria-hidden="true"/>}</div><div className={`step-doodle doodle-${index + 1}`} aria-hidden="true">{icon}</div><h3>{title}</h3><p>{text}</p></article></Reveal>)}</div>
  </div></section>;
}
