import { useEffect, useState } from "react";

const sections = [
  ["Features", "features"],
  ["How it works", "how-it-works"],
  ["AI Interviewer", "ai-interviewer"],
  ["FAQ", "faq"],
];

export default function Navbar({ onGetStarted }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("top");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.15, 0.4] });
    ["top", ...sections.map(([, id]) => id)].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); observer.disconnect(); };
  }, []);

  return (
    <header className={`landing-nav${scrolled ? " is-scrolled" : ""}`}>
      <a className="landing-brand" href="#top" aria-label="CodeMeet home">
        <span className="brand-mark" aria-hidden="true">{"</>"}</span><span>CodeMeet</span>
      </a>
      <nav className={`landing-nav-links${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
        {sections.map(([label, id]) => <a onClick={() => setMenuOpen(false)} className={active === id ? "is-active" : ""} href={`#${id}`} key={id}>{label}</a>)}
      </nav>
      <button className="nav-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><i/><i/><i/></button>
      <button className="landing-nav-cta" type="button" onClick={onGetStarted}>Get started <span aria-hidden="true">↗</span></button>
    </header>
  );
}
