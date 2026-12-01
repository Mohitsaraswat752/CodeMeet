import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  FileText,
  LoaderCircle,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  analyzeResume,
  getResumes,
  uploadResume,
} from "./services/resumeService";

const panelStyle = {
  marginTop: 28,
  padding: 26,
  background: "#111827",
  border: "1px solid #263248",
  borderRadius: 20,
};

const inputStyle = {
  width: "100%",
  marginTop: 8,
  padding: 13,
  borderRadius: 10,
  background: "#080d1b",
  color: "#f8fafc",
  border: "1px solid #334155",
};

const selectStyle = { ...inputStyle, cursor: "pointer" };
const fieldStyle = { display: "block", marginBottom: 20, color: "#cbd5e1" };
const mutedStyle = { color: "#94a3b8", lineHeight: 1.6 };

function ResumeAnalysis({ analysis }) {
  if (!analysis) return null;

  const sections = [
    ["Technical skills", analysis.skills?.technical],
    ["Frameworks", analysis.skills?.frameworks],
    ["Tools", analysis.skills?.tools],
    ["Soft skills", analysis.skills?.softSkills],
    ["Strengths", analysis.strengths],
    ["Areas to improve", analysis.weaknesses],
    ["Missing sections", analysis.missingSections],
    ["Project ideas", analysis.projectSuggestions],
    ["Revision topics", analysis.revisionTopics],
  ];

  return (
    <section
      aria-label="Resume analysis"
      style={{
        marginTop: 18,
        padding: 20,
        border: "1px solid #334155",
        borderRadius: 14,
        background: "#080d1b",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <strong style={{ color: "#c7d2fe" }}>Resume analysis</strong>
          <p style={mutedStyle}>{analysis.summary}</p>
        </div>
        <div style={{ minWidth: 100, textAlign: "center" }}>
          <strong style={{ display: "block", color: "#a5b4fc", fontSize: 28 }}>
            {analysis.atsScore}/100
          </strong>
          <span style={{ ...mutedStyle, fontSize: 12 }}>ATS score</span>
        </div>
      </div>
      <p style={mutedStyle}>
        <strong>Detected role:</strong> {analysis.detectedRole || "Not detected"} ·{" "}
        <strong>Experience:</strong> {analysis.experienceLevel || "Not detected"}
      </p>
      <p style={mutedStyle}>{analysis.atsFeedback}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14 }}>
        {sections.map(([title, items]) =>
          items?.length ? (
            <div key={title}>
              <strong>{title}</strong>
              <ul style={{ ...mutedStyle, paddingLeft: 20 }}>
                {items.map((item) => <li key={`${title}-${item}`}>{item}</li>)}
              </ul>
            </div>
          ) : null,
        )}
      </div>
    </section>
  );
}

export default function InterviewSetup({ onBack, onStart }) {
  const [role, setRole] = useState("");
  const [type, setType] = useState("Technical");
  const [experienceLevel, setExperienceLevel] = useState("Fresher");
  const [difficulty, setDifficulty] = useState("Medium");
  const [answerMode, setAnswerMode] = useState("Text");
  const [questionCount, setQuestionCount] = useState(5);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getResumes()
      .then((items) => {
        if (active) setResumes(items);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load saved resumes.");
      });
    return () => { active = false; };
  }, []);

  const selectedResume = resumes.find((item) => item._id === resumeId);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setError("");
    setNotice("");
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") || file.type !== "application/pdf") {
      setError("Choose a valid PDF resume.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    try {
      const result = await uploadResume(file, setUploadProgress);
      const resume = {
        _id: result.data.resumeId,
        originalName: result.data.originalName,
        wordCount: result.data.wordCount,
        status: result.data.status,
        analysisResult: null,
      };
      setResumes((items) => [resume, ...items.filter((item) => item._id !== resume._id)]);
      setResumeId(resume._id);
      setNotice(`Uploaded ${resume.originalName} · ${resume.wordCount} words extracted.`);
    } catch (uploadError) {
      setError(uploadError.message || "Resume upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleAnalysis = async () => {
    if (!resumeId) return;
    setAnalyzing(true);
    setError("");
    setNotice("");
    try {
      const analyzedResume = await analyzeResume(resumeId);
      setResumes((items) => items.map((item) => item._id === resumeId ? analyzedResume : item));
      setNotice("Resume analysis is ready.");
    } catch (analysisError) {
      setError(analysisError.message || "Resume analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStart = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!role.trim()) {
      setError("Enter the role you are preparing for.");
      return;
    }
    if (!Number.isInteger(Number(questionCount)) || questionCount < 3 || questionCount > 15) {
      setError("Choose between 3 and 15 questions.");
      return;
    }

    setStarting(true);
    try {
      await onStart({
        targetRole: role.trim(),
        interviewType: type,
        experienceLevel,
        difficulty,
        answerMode,
        questionCount: Number(questionCount),
        ...(resumeId ? { resumeId } : {}),
      });
    } catch (startError) {
      setError(startError.message || "Could not start the interview.");
    } finally {
      setStarting(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "#080d1b", color: "#f8fafc", padding: "40px 20px", fontFamily: "Inter, system-ui, sans-serif" }}>
      <div style={{ maxWidth: 850, margin: "auto" }}>
        <button onClick={onBack} style={{ background: "#111827", color: "white", border: "1px solid #334155", padding: "10px 15px", borderRadius: 10, cursor: "pointer" }}>
          <ArrowLeft size={16} style={{ verticalAlign: "middle", marginRight: 8 }} />
          Back
        </button>
        <h1 style={{ marginTop: 35 }}>Configure your interview</h1>
        <p style={mutedStyle}>Choose your goals and let AI tailor the practice session.</p>

        <form onSubmit={handleStart} style={panelStyle}>
          <label style={fieldStyle}>
            <Briefcase size={16} style={{ verticalAlign: "middle", marginRight: 8 }} />
            Target role
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              placeholder="e.g. Frontend Engineer"
              maxLength={120}
              required
              style={inputStyle}
            />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
            <label style={fieldStyle}>Interview type
              <select value={type} onChange={(event) => setType(event.target.value)} style={selectStyle}>
                {["Technical", "HR", "Mixed"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label style={fieldStyle}>Experience level
              <select value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value)} style={selectStyle}>
                {["Fresher", "Beginner", "Experienced"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label style={fieldStyle}>Difficulty
              <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} style={selectStyle}>
                {["Easy", "Medium", "Hard"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label style={fieldStyle}>Answer mode
              <select value={answerMode} onChange={(event) => setAnswerMode(event.target.value)} style={selectStyle}>
                {["Text", "Voice", "Mixed"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label style={fieldStyle}>Questions (3–15)
              <input
                type="number"
                min="3"
                max="15"
                step="1"
                value={questionCount}
                onChange={(event) => setQuestionCount(Number(event.target.value))}
                style={inputStyle}
              />
            </label>
          </div>

          <section aria-label="Resume upload">
            <label style={fieldStyle}>Resume (optional PDF, max 5 MB)</label>
            <label style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, border: "1px dashed #475569", borderRadius: 12, cursor: uploading ? "wait" : "pointer" }}>
              {uploading ? <LoaderCircle className="ai-spin" /> : <Upload size={20} />}
              <span>{uploading ? `Uploading ${uploadProgress}%` : "Choose and upload PDF resume"}</span>
              <input type="file" accept="application/pdf,.pdf" hidden disabled={uploading} onChange={handleFile} />
            </label>
            {uploading && (
              <progress aria-label="Resume upload progress" value={uploadProgress} max="100" style={{ width: "100%", marginTop: 10 }} />
            )}

            {resumes.length > 0 && (
              <label style={{ ...fieldStyle, marginTop: 18 }}>Use an uploaded resume
                <select value={resumeId} onChange={(event) => setResumeId(event.target.value)} style={selectStyle}>
                  <option value="">No resume</option>
                  {resumes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.originalName} · {item.status}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {selectedResume && (
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <span style={mutedStyle}><FileText size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />{selectedResume.originalName}</span>
                  <button type="button" onClick={handleAnalysis} disabled={analyzing || uploading} style={{ padding: "9px 13px", border: "1px solid #6366f1", borderRadius: 9, background: "#312e81", color: "white", cursor: "pointer" }}>
                    {analyzing ? <><LoaderCircle className="ai-spin" size={14} /> Analyzing…</> : <><Sparkles size={14} /> Analyze resume</>}
                  </button>
                </div>
                <ResumeAnalysis analysis={selectedResume.analysisResult} />
              </div>
            )}
          </section>

          {error && <p role="alert" style={{ color: "#fca5a5", marginTop: 18 }}>{error}</p>}
          {notice && <p role="status" style={{ color: "#86efac", marginTop: 18 }}>{notice}</p>}

          <button type="submit" disabled={starting || uploading || analyzing} style={{ width: "100%", marginTop: 26, padding: 16, background: "#6366f1", color: "white", border: 0, borderRadius: 12, fontWeight: 700, cursor: "pointer", opacity: starting || uploading || analyzing ? 0.65 : 1 }}>
            {starting ? <><LoaderCircle className="ai-spin" size={16} /> Generating questions…</> : <><Sparkles size={16} style={{ verticalAlign: "middle", marginRight: 8 }} /> Start interview</>}
          </button>
        </form>
      </div>
      <style>{`@keyframes ai-spin { to { transform: rotate(360deg); } } .ai-spin { animation: ai-spin 1s linear infinite; } select option { background: #111827; }`}</style>
    </main>
  );
}
