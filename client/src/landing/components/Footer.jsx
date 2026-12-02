import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Mascot from "./Mascot";

const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export default function Footer() {
  const [dance, setDance] = useState(false);
  useEffect(() => {
    let progress = 0;
    const onKeyDown = (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      progress = key === code[progress] ? progress + 1 : (key === code[0] ? 1 : 0);
      if (progress === code.length) { progress = 0; setDance(true); window.setTimeout(() => setDance(false), 2400); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return <footer className="landing-footer"><div className="footer-main"><div className="footer-brand-col"><a className="landing-brand" href="#top"><span className="brand-mark" aria-hidden="true">{"</>"}</span><span>CodeMeet</span></a><p>For the “wait, I have an idea” people.</p><div className="footer-socials" aria-label="Social links"><a href="https://github.com" aria-label="GitHub">⌘</a><a href="https://www.linkedin.com" aria-label="LinkedIn">in</a><a href="https://www.instagram.com" aria-label="Instagram">◎</a></div></div><div className="footer-link-col"><b>Explore</b><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#faq">FAQ</a></div><div className="footer-link-col"><b>Try it out</b><a href="#top">Start collaborating</a><Link to="/ai-interview">AI Interviewer</Link></div><div className={`footer-mascot${dance ? " is-dancing" : ""}`} aria-hidden="true"><span className="easter-egg-hint">psst... ↑↑↓↓←→←→BA</span><span className="footer-raccoon"><Mascot loading="lazy" /></span></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} CodeMeet. Built with snacks and good intentions.</span><span>Made for devs, by devs <i>♥</i></span></div></footer>;
}
