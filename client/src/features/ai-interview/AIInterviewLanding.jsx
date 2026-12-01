import {
  ArrowLeft,
  BrainCircuit,
  FileText,
  Mic,
  Play,
  Sparkles,
  Trash2,
} from "lucide-react";

const features = [
  { icon: BrainCircuit, title: "Role-focused practice", text: "Practice technical and HR questions tailored to the role you want." },
  { icon: Mic, title: "Speak or type", text: "Use text answers or voice transcription when your browser supports it." },
  { icon: FileText, title: "Resume-aware feedback", text: "Use resume insights and project details to make practice personal." },
];

export default function AIInterviewLanding({
  onBack,
  onStart,
  history = [],
  loadingHistory = false,
  historyError = "",
  onOpenInterview,
  onDeleteInterview,
}) {
  return (
    <main style={{ minHeight: "100vh", background: "#080d1b", color: "#f8fafc", fontFamily: "Inter,system-ui,sans-serif", padding: "32px clamp(20px,6vw,80px)" }}>
      <button onClick={onBack} style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid #334155", borderRadius: 12, padding: "10px 14px", background: "#111827", color: "#e2e8f0", cursor: "pointer" }}>
        <ArrowLeft size={17} /> Back to CodeMeet
      </button>
      <section style={{ maxWidth: 1000, margin: "70px auto 0", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#a5b4fc", background: "#312e8140", border: "1px solid #6366f140", borderRadius: 999, padding: "8px 14px", fontSize: 13 }}>
          <Sparkles size={16} /> AI-powered interview practice
        </div>
        <h1 style={{ fontSize: "clamp(40px,7vw,76px)", lineHeight: 1.08, letterSpacing: "-2px", margin: "24px 0 18px" }}>
          Practice interviews.<br /><span style={{ color: "#a5b4fc" }}>Build confidence.</span>
        </h1>
        <p style={{ maxWidth: 650, margin: "0 auto", color: "#94a3b8", fontSize: 18, lineHeight: 1.7 }}>
          Prepare with personalized questions, one-at-a-time practice and actionable AI feedback.
        </p>
        <button onClick={onStart} style={{ marginTop: 28, border: 0, borderRadius: 14, padding: "15px 22px", background: "#6366f1", color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
          Start an interview <span aria-hidden="true">→</span>
        </button>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 18, maxWidth: 1000, margin: "64px auto 0" }}>
        {features.map(({ icon: Icon, title, text }) => (
          <article key={title} style={{ padding: 24, border: "1px solid #263248", background: "#111827", borderRadius: 22 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, display: "grid", placeItems: "center", background: "#312e8140", color: "#a5b4fc" }}><Icon size={22} /></div>
            <h2 style={{ fontSize: 19, margin: "18px 0 10px" }}>{title}</h2>
            <p style={{ color: "#94a3b8", lineHeight: 1.6, margin: 0 }}>{text}</p>
          </article>
        ))}
      </section>

      <section style={{ maxWidth: 1000, margin: "64px auto 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ marginBottom: 6 }}>Your interview history</h2>
            <p style={{ color: "#94a3b8", marginTop: 0 }}>Review reports or continue an interview in progress.</p>
          </div>
          {loadingHistory && <span role="status" style={{ color: "#a5b4fc" }}>Loading history…</span>}
        </div>
        {historyError && <p role="alert" style={{ color: "#fca5a5" }}>{historyError}</p>}
        {loadingHistory && (
          <div aria-label="Loading interview history" style={{ display: "grid", gap: 12 }}>
            {[0, 1, 2].map((item) => (
              <div key={item} style={{ height: 82, borderRadius: 16, background: "linear-gradient(90deg,#111827 25%,#1e293b 50%,#111827 75%)", backgroundSize: "200% 100%", animation: "ai-skeleton 1.4s ease infinite" }} />
            ))}
          </div>
        )}
        {!loadingHistory && !historyError && history.length === 0 && (
          <div style={{ padding: 24, border: "1px dashed #334155", borderRadius: 16, color: "#94a3b8" }}>
            No interviews yet. Your completed practice sessions will appear here.
          </div>
        )}
        <div style={{ display: "grid", gap: 12 }}>
          {history.map((item) => (
            <article key={item._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", padding: 18, border: "1px solid #263248", background: "#111827", borderRadius: 16 }}>
              <div>
                <strong style={{ fontSize: 17 }}>{item.targetRole}</strong>
                <p style={{ color: "#94a3b8", margin: "7px 0 0" }}>
                  {item.interviewType} · {item.questionCount} questions · {new Date(item.createdAt).toLocaleDateString()}
                  {typeof item.overallScore === "number" ? ` · Score ${item.overallScore}/100` : ""}
                </p>
                <span style={{ color: item.status === "evaluated" ? "#86efac" : "#c4b5fd", fontSize: 12, textTransform: "capitalize" }}>
                  {item.status?.replace("_", " ")}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => onOpenInterview(item._id)} style={{ display: "inline-flex", alignItems: "center", gap: 7, border: "1px solid #6366f1", borderRadius: 9, padding: "9px 12px", background: "#312e81", color: "white", cursor: "pointer" }}>
                  <Play size={14} /> {item.status === "evaluated" ? "View report" : "Continue"}
                </button>
                <button aria-label={`Delete ${item.targetRole} interview`} onClick={() => onDeleteInterview(item._id)} style={{ display: "inline-flex", alignItems: "center", border: "1px solid #475569", borderRadius: 9, padding: "9px 11px", background: "transparent", color: "#cbd5e1", cursor: "pointer" }}>
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <p style={{ textAlign: "center", color: "#64748b", marginTop: 56, fontSize: 13 }}>CodeMeet · AI Mock Interview</p>
      <style>{`@keyframes ai-skeleton { to { background-position: -200% 0; } }`}</style>
    </main>
  );
}
