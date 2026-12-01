import { ArrowLeft, BrainCircuit, FileText, Mic, Sparkles } from "lucide-react";

const features = [
  { icon: BrainCircuit, title: "Role-focused practice", text: "Practice technical and HR questions for the role you're preparing for." },
  { icon: Mic, title: "Speak or type", text: "Prepare answers in a comfortable format as you work through an interview." },
  { icon: FileText, title: "Resume-aware feedback", text: "Use resume insights to make interview preparation more relevant." },
];

export default function AIInterviewLanding({ onBack, onStart }) {
  return (
    <main className="ai-interview-landing" style={{minHeight:"100vh",background:"#080d1b",color:"#f8fafc",fontFamily:"Inter,system-ui,sans-serif",padding:"32px clamp(20px,6vw,80px)"}}>
      <button onClick={onBack} style={{display:"inline-flex",alignItems:"center",gap:8,border:"1px solid #334155",borderRadius:12,padding:"10px 14px",background:"#111827",color:"#e2e8f0",cursor:"pointer"}}><ArrowLeft size={17}/> Back to CodeMeet</button>
      <section style={{maxWidth:1000,margin:"80px auto 0",textAlign:"center"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,color:"#a5b4fc",background:"#312e8140",border:"1px solid #6366f140",borderRadius:999,padding:"8px 14px",fontSize:13}}><Sparkles size={16}/> AI-powered interview practice</div>
        <h1 style={{fontSize:"clamp(40px,7vw,76px)",lineHeight:1.08,letterSpacing:"-2px",margin:"24px 0 18px"}}>Practice interviews.<br/><span style={{color:"#a5b4fc"}}>Build confidence.</span></h1>
        <p style={{maxWidth:650,margin:"0 auto",color:"#94a3b8",fontSize:18,lineHeight:1.7}}>Prepare for your next opportunity with structured mock interviews, AI-generated questions and actionable feedback.</p>
        <div style={{display:"flex",justifyContent:"center",gap:12,flexWrap:"wrap",marginTop:32}}>
          <button
              onClick={onStart}
              style={{
                border: 0,
                borderRadius: 14,
                padding: "15px 22px",
                background: "#6366f1",
                color: "white",
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              Start Interview <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:18,maxWidth:1000,margin:"72px auto 0"}}>
        {features.map(({icon:Icon,title,text})=><article key={title} style={{padding:24,border:"1px solid #263248",background:"#111827",borderRadius:22}}><div style={{width:44,height:44,borderRadius:13,display:"grid",placeItems:"center",background:"#312e8140",color:"#a5b4fc"}}><Icon size={22}/></div><h2 style={{fontSize:19,margin:"18px 0 10px"}}>{title}</h2><p style={{color:"#94a3b8",lineHeight:1.6,margin:0}}>{text}</p></article>)}
      </section>
      <p style={{textAlign:"center",color:"#64748b",marginTop:56,fontSize:13}}>CodeMeet · AI Mock Interview</p>
    </main>
  );
}
