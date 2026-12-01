
import { useState } from "react";
import { ArrowLeft, Briefcase, FileText, Sparkles } from "lucide-react";

export default function InterviewSetup({ onBack }) {
  const [role, setRole] = useState("");
  const [type, setType] = useState("Technical");
  const [resume, setResume] = useState(null);

  return (
    <main style={{ minHeight: "100vh", background: "#080d1b", color: "#f8fafc", padding: "40px 20px", fontFamily: "Inter, system-ui, sans-serif" }}>
      <div style={{ maxWidth: 700, margin: "auto" }}>
        <button onClick={onBack} style={{ background: "#111827", color: "white", border: "1px solid #334155", padding: "10px 15px", borderRadius: 10, cursor: "pointer" }}>
          <ArrowLeft size={16} style={{ verticalAlign: "middle", marginRight: 8 }} />
          Back
        </button>

        <h1 style={{ marginTop: 35 }}>Configure your interview</h1>
        <p style={{ color: "#94a3b8" }}>Customize your mock interview practice.</p>

        <div style={{ marginTop: 30, padding: 25, background: "#111827", border: "1px solid #263248", borderRadius: 20 }}>
          <label>Target role</label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Software Engineer"
            style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: 10, marginBottom: 25, padding: 14, borderRadius: 10, background: "#080d1b", color: "white", border: "1px solid #334155" }}
          />

          <label>Interview type</label>
          <div style={{ display: "flex", gap: 12, marginTop: 10, marginBottom: 25 }}>
            {["Technical", "HR"].map((item) => (
              <button key={item} onClick={() => setType(item)} style={{ flex: 1, padding: 14, borderRadius: 10, border: type === item ? "1px solid #818cf8" : "1px solid #334155", background: type === item ? "#312e81" : "#080d1b", color: "white", cursor: "pointer" }}>
                {item}
              </button>
            ))}
          </div>

          <label>Upload resume (PDF)</label>
          <label style={{ display: "flex", alignItems: "center", gap: 10, padding: 18, marginTop: 10, border: "1px dashed #475569", borderRadius: 12, cursor: "pointer" }}>
            <FileText />
            <span>{resume ? resume.name : "Choose resume PDF"}</span>
            <input type="file" accept=".pdf" hidden onChange={(e) => setResume(e.target.files?.[0] || null)} />
          </label>

          <button
            disabled={!role.trim()}
            onClick={() => alert("Setup saved locally. Interview backend integration is the next milestone.")}
            style={{ width: "100%", marginTop: 30, padding: 16, background: "#6366f1", color: "white", border: 0, borderRadius: 12, fontWeight: 700, cursor: role.trim() ? "pointer" : "not-allowed", opacity: role.trim() ? 1 : 0.5 }}
          >
            <Sparkles size={16} style={{ verticalAlign: "middle", marginRight: 8 }} />
            Start Interview
          </button>
        </div>
      </div>
    </main>
  );
}
