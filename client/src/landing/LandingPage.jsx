import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import Footer from "./components/Footer";
import SocialProof from "./components/SocialProof";
import InterviewSpotlight from "./components/InterviewSpotlight";
import FAQ from "./components/FAQ";
import FinalCTA from "./components/FinalCTA";
import CursorTrail from "./components/CursorTrail";
import "./landing.css";

export default function LandingPage({ onGetStarted }) {
  return (
    <div className="codemeet-landing">
      <CursorTrail />
      <Navbar onGetStarted={onGetStarted} />
      <main>
        <Hero onGetStarted={onGetStarted} />
        <SocialProof />
        <Features />
        <InterviewSpotlight />
        <HowItWorks />
        <FAQ />
        <FinalCTA onGetStarted={onGetStarted} />
      </main>
      <Footer />
    </div>
  );
}
