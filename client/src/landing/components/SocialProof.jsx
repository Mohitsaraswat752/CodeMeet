import Reveal from "./Reveal";

const quotes = [
  ["“We stopped saying ‘can you see my screen?’ about 40 times a day.”", "Nina P.", "Frontend dev", "avatar-one"],
  ["“The whiteboard saved our architecture meeting from becoming interpretive dance.”", "Dev R.", "Team lead", "avatar-three"],
  ["“It feels like pulling up a chair, even when your teammate is three time zones away.”", "Alex K.", "Indie builder", "avatar-two"],
];

export default function SocialProof() {
  return <section className="social-proof-section" aria-label="Developer testimonials">
    <Reveal className="logo-strip"><span className="mono-label">GOOD COMPANY, GOOD CODE</span><span className="used-by">Used by devs at...</span><div className="placeholder-logos"><b>◈ vertex</b><b>✳ tinycloud</b><b>⌘ shipyard</b><b>◉ byteworks</b><b>✦ sunday.dev</b></div></Reveal>
    <div className="testimonial-grid">{quotes.map(([quote, name, role, avatar], index) => <Reveal key={name} delay={index * 100}><article className={`testimonial-card testimonial-${index + 1}`}><span className="quote-mark">“</span><p>{quote}</p><div className="testimonial-author"><i className={`avatar-photo ${avatar}`}>{name[0]}</i><span><b>{name}</b><small>{role}</small></span><span className="tiny-stars" aria-label="5 stars">★★★★★</span></div></article></Reveal>)}</div>
  </section>;
}
