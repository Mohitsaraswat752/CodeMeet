import { useState } from "react";
import Reveal from "./Reveal";

const questions = [
  ["Do my teammates need to install anything?", "Nope. Share the room and get straight to the good part."],
  ["What can we do together in a room?", "Collaborate on code, talk over video or audio, and sketch ideas on the whiteboard."],
  ["Can I practice interviews too?", "Absolutely. The AI Interviewer gives you a dedicated space to practice and get feedback."],
  ["Is CodeMeet free to try?", "Yes. You can create an account and start exploring CodeMeet today."],
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return <section className="faq-section" id="faq"><div className="faq-shell"><Reveal className="section-heading"><span className="section-kicker">GOOD QUESTIONS, FAIR ENOUGH</span><h2>FAQ <em>ish.</em></h2><p>The quick answers before you go make something.</p></Reveal><div className="faq-list">{questions.map(([question, answer], index) => <Reveal key={question} delay={index * 60}><article className={`faq-item${open === index ? " is-open" : ""}`}><button aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)} type="button"><span>{question}</span><i aria-hidden="true">{open === index ? "−" : "+"}</i></button>{open === index && <p>{answer}</p>}</article></Reveal>)}</div></div></section>;
}
