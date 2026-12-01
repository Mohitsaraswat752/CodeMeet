import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
} from "lucide-react";
import AIInterviewLanding from "./AIInterviewLanding";
import InterviewSetup from "./InterviewSetup";
import {
  createInterview,
  deleteInterview,
  finishInterview,
  getInterview,
  getInterviews,
  submitAnswer,
} from "./services/resumeService";

const pageStyle = {
  minHeight: "100vh",
  background: "#080d1b",
  color: "#f8fafc",
  padding: "32px clamp(18px,5vw,64px)",
  fontFamily: "Inter, system-ui, sans-serif",
};

const cardStyle = {
  background: "#111827",
  border: "1px solid #263248",
  borderRadius: 18,
  padding: 24,
};

const textMuted = { color: "#94a3b8", lineHeight: 1.65 };

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remaining = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remaining}`;
}

function InterviewSession({ interview, onInterviewChange, onFinish, onBack, onCompleted }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answersByQuestion, setAnswersByQuestion] = useState({});
  const [answerModesByQuestion, setAnswerModesByQuestion] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const recognitionRef = useRef(null);
  const question = interview.questions[questionIndex];
  const evaluatedCount = interview.questions.filter((item) => item.evaluation?.evaluatedAt).length;
  const alreadySubmitted = Boolean(question?.evaluation?.evaluatedAt);
  const answer = answersByQuestion[question?.questionId] ??
    (question?.answerText || question?.transcript || "");
  const answerModeUsed = answerModesByQuestion[question?.questionId] ??
    question?.answerModeUsed ?? "text";

  useEffect(() => {
    const updateTime = () => {
      const start = new Date(interview.startedAt || interview.createdAt).getTime();
      setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    };
    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [interview.startedAt, interview.createdAt]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const handleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice transcription is not supported in this browser. You can type your answer instead.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();
      setAnswersByQuestion((current) => {
        const existing = current[question.questionId] ??
          (question.answerText || question.transcript || "");
        return {
          ...current,
          [question.questionId]: `${existing}${existing ? " " : ""}${transcript}`,
        };
      });
      setAnswerModesByQuestion((current) => ({
        ...current,
        [question.questionId]: "voice",
      }));
      setError("");
    };
    recognition.onerror = () => {
      setError("Voice capture was interrupted. Try again or type your answer.");
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    setError("");
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("Voice capture could not start. Try again or type your answer.");
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || submitting || alreadySubmitted) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await submitAnswer(interview._id, {
        questionId: question.questionId,
        answerText: answerModeUsed === "text" ? answer.trim() : "",
        transcript: answerModeUsed === "voice" ? answer.trim() : "",
        answerModeUsed,
      });
      const updatedInterview = {
        ...interview,
        questions: interview.questions.map((item) =>
          item.questionId === question.questionId
            ? { ...item, ...result.question }
            : item,
        ),
      };
      onInterviewChange(updatedInterview);
    } catch (submitError) {
      setError(submitError.message || "Answer submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnd = async () => {
    if (ending || evaluatedCount === 0) return;
    if (!window.confirm("End this interview and generate your final report?")) return;
    setEnding(true);
    setError("");
    try {
      const completedInterview = await onFinish(interview._id);
      onCompleted(completedInterview);
    } catch (finishError) {
      setError(finishError.message || "Could not generate the final report.");
    } finally {
      setEnding(false);
    }
  };

  const handleBack = () => {
    if (answer.trim() && !alreadySubmitted && !window.confirm("Leave this interview? Your unsent answer will be lost.")) {
      return;
    }
    onBack();
  };

  if (!question) {
    return <main style={pageStyle}><p role="alert">This interview has no questions.</p></main>;
  }

  return (
    <main style={pageStyle}>
      <div style={{ maxWidth: 1050, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <button onClick={handleBack} style={{ border: "1px solid #334155", borderRadius: 10, padding: "10px 13px", background: "#111827", color: "white", cursor: "pointer" }}>
            <ArrowLeft size={15} style={{ verticalAlign: "middle", marginRight: 7 }} /> Interviews
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#cbd5e1" }}>
            <Clock3 size={17} /> {formatTime(elapsed)}
          </div>
          <button onClick={handleEnd} disabled={ending || evaluatedCount === 0} style={{ border: "1px solid #ef444480", borderRadius: 10, padding: "10px 14px", background: "#7f1d1d55", color: "#fecaca", cursor: "pointer", opacity: evaluatedCount === 0 ? 0.55 : 1 }}>
            {ending ? "Generating report…" : "End interview"}
          </button>
        </div>

        <div style={{ margin: "28px 0 16px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div>
            <p style={{ color: "#a5b4fc", margin: "0 0 6px" }}>{interview.targetRole} · {interview.interviewType}</p>
            <h1 style={{ margin: 0 }}>Interview practice</h1>
          </div>
          <span style={{ ...textMuted, alignSelf: "end" }}>Completed {evaluatedCount} of {interview.questions.length}</span>
        </div>
        <div aria-label="Interview progress" style={{ height: 7, background: "#1e293b", borderRadius: 99, overflow: "hidden", marginBottom: 22 }}>
          <div style={{ height: "100%", width: `${((questionIndex + 1) / interview.questions.length) * 100}%`, background: "#818cf8", transition: "width .2s" }} />
        </div>

        <section style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ color: "#c7d2fe", fontSize: 14, fontWeight: 700 }}>QUESTION {questionIndex + 1} OF {interview.questions.length}</span>
            <span style={{ color: "#94a3b8", fontSize: 13 }}>{question.category} · {question.difficulty}</span>
          </div>
          <h2 style={{ fontSize: "clamp(21px,3vw,30px)", lineHeight: 1.45, margin: "24px 0 28px" }}>{question.text}</h2>
          <label htmlFor="interview-answer" style={{ display: "block", marginBottom: 9, color: "#cbd5e1", fontWeight: 600 }}>Your answer</label>
          <textarea
            id="interview-answer"
            value={answer}
            onChange={(event) => {
              setAnswersByQuestion((current) => ({
                ...current,
                [question.questionId]: event.target.value,
              }));
              setAnswerModesByQuestion((current) => ({
                ...current,
                [question.questionId]: "text",
              }));
            }}
            disabled={alreadySubmitted || submitting}
            maxLength={10000}
            rows={8}
            placeholder="Structure your answer clearly. Add examples where relevant…"
            style={{ width: "100%", resize: "vertical", padding: 15, borderRadius: 12, border: "1px solid #334155", background: "#080d1b", color: "#f8fafc", font: "inherit", lineHeight: 1.6 }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7, gap: 10, color: "#64748b", fontSize: 12 }}>
            <span>Answers are saved and evaluated when submitted.</span><span>{answer.length}/10,000</span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
            {interview.answerMode !== "Text" && (
              <button onClick={handleVoice} disabled={alreadySubmitted || submitting} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 14px", borderRadius: 10, border: "1px solid #475569", background: listening ? "#7f1d1d" : "#1e293b", color: "white", cursor: "pointer" }}>
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
                {listening ? "Stop voice input" : "Answer with voice"}
              </button>
            )}
            <button onClick={handleSubmitAnswer} disabled={alreadySubmitted || submitting || !answer.trim()} style={{ display: "inline-flex", alignItems: "center", gap: 8, marginLeft: "auto", padding: "11px 16px", borderRadius: 10, border: 0, background: "#6366f1", color: "white", fontWeight: 700, cursor: "pointer", opacity: alreadySubmitted || submitting || !answer.trim() ? 0.55 : 1 }}>
              {submitting ? <LoaderCircle className="ai-spin" size={16} /> : alreadySubmitted ? <CheckCircle2 size={16} /> : <Send size={16} />}
              {submitting ? "Evaluating…" : alreadySubmitted ? "Answer submitted" : "Submit answer"}
            </button>
          </div>

          {error && <p role="alert" style={{ color: "#fca5a5", marginTop: 15 }}>{error}</p>}
          {question.evaluation?.evaluatedAt && (
            <div style={{ marginTop: 24, padding: 20, border: "1px solid #3730a3", borderRadius: 14, background: "#1e1b4b55" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Sparkles size={18} color="#a5b4fc" />
                <h3 style={{ margin: 0 }}>AI feedback · {question.evaluation.score}/100</h3>
              </div>
              <p style={textMuted}>{question.evaluation.feedback}</p>
              <FeedbackList title="Strengths" items={question.evaluation.strengths} />
              <FeedbackList title="Areas to improve" items={question.evaluation.weaknesses} />
              <FeedbackList title="Missing concepts" items={question.evaluation.missingKeywords} />
              {question.evaluation.suggestedAnswer && (
                <details style={{ marginTop: 14, color: "#cbd5e1" }}>
                  <summary style={{ cursor: "pointer" }}>Suggested stronger answer</summary>
                  <p style={textMuted}>{question.evaluation.suggestedAnswer}</p>
                </details>
              )}
            </div>
          )}
        </section>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, gap: 12 }}>
          <button onClick={() => { setError(""); setQuestionIndex((index) => Math.max(0, index - 1)); }} disabled={questionIndex === 0} style={navButtonStyle(questionIndex === 0)}>Previous</button>
          <button onClick={() => { setError(""); setQuestionIndex((index) => Math.min(interview.questions.length - 1, index + 1)); }} disabled={questionIndex === interview.questions.length - 1} style={navButtonStyle(questionIndex === interview.questions.length - 1)}>Next question</button>
        </div>
      </div>
      <style>{`@keyframes ai-spin { to { transform: rotate(360deg); } } .ai-spin { animation: ai-spin 1s linear infinite; }`}</style>
    </main>
  );
}

function navButtonStyle(disabled) {
  return {
    border: "1px solid #334155",
    borderRadius: 10,
    padding: "11px 15px",
    background: "#111827",
    color: "#e2e8f0",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.45 : 1,
  };
}

function FeedbackList({ title, items = [] }) {
  if (!items.length) return null;
  return (
    <div style={{ marginTop: 14 }}>
      <strong>{title}</strong>
      <ul style={{ ...textMuted, marginBottom: 0 }}>
        {items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}
      </ul>
    </div>
  );
}

function InterviewReport({ interview, onBack }) {
  const report = interview.finalReport || {};
  const score = interview.overallScore ?? 0;
  const sections = [
    ["Technical knowledge", report.technicalKnowledgeAssessment],
    ["Communication", report.communicationAssessment],
    ["Problem solving", report.problemSolvingAssessment],
    ["Readiness", report.readinessAssessment],
  ];

  return (
    <main style={pageStyle}>
      <div style={{ maxWidth: 1050, margin: "0 auto" }}>
        <button onClick={onBack} style={{ border: "1px solid #334155", borderRadius: 10, padding: "10px 13px", background: "#111827", color: "white", cursor: "pointer" }}>
          <ArrowLeft size={15} style={{ verticalAlign: "middle", marginRight: 7 }} /> Interview history
        </button>
        <header style={{ ...cardStyle, marginTop: 24, display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
          <div style={{ width: 140, height: 140, flex: "0 0 140px", borderRadius: "50%", display: "grid", placeItems: "center", background: `conic-gradient(#818cf8 ${score}%, #263248 ${score}% 100%)` }}>
            <div style={{ width: 112, height: 112, borderRadius: "50%", display: "grid", placeContent: "center", textAlign: "center", background: "#111827" }}>
              <strong style={{ fontSize: 30 }}>{score}</strong><span style={{ color: "#94a3b8", fontSize: 12 }}>OUT OF 100</span>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 230 }}>
            <span style={{ color: "#a5b4fc" }}>INTERVIEW REPORT</span>
            <h1 style={{ margin: "8px 0" }}>{interview.targetRole}</h1>
            <p style={textMuted}>{report.summary}</p>
            <p style={{ color: "#c7d2fe" }}><strong>Readiness:</strong> {report.readinessAssessment || "Report unavailable"}</p>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14, marginTop: 18 }}>
          {[
            ["Technical", report.technicalScore],
            ["Communication", report.communicationScore],
            ["Problem solving", report.problemSolvingScore],
          ].map(([label, value]) => (
            <article key={label} style={cardStyle}>
              <p style={{ ...textMuted, marginTop: 0 }}>{label}</p>
              <strong style={{ fontSize: 28 }}>{value ?? 0}<span style={{ color: "#64748b", fontSize: 14 }}>/100</span></strong>
              <div style={{ height: 6, background: "#263248", borderRadius: 99, marginTop: 14 }}>
                <div style={{ height: "100%", width: `${value ?? 0}%`, background: "#818cf8", borderRadius: 99 }} />
              </div>
            </article>
          ))}
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 14, marginTop: 18 }}>
          {sections.map(([title, content]) => (
            <article key={title} style={cardStyle}>
              <h3 style={{ marginTop: 0 }}>{title}</h3>
              <p style={textMuted}>{content || "No assessment available."}</p>
            </article>
          ))}
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 14, marginTop: 18 }}>
          <ReportList title="Overall strengths" items={report.strengths?.length ? report.strengths : report.strongestAreas} />
          <ReportList title="Areas to improve" items={report.weaknesses?.length ? report.weaknesses : report.weakestAreas} />
          <ReportList title="Revision topics" items={report.revisionTopics} />
          <ReportList title="Personal study plan" items={report.studyPlan?.length ? report.studyPlan : report.improvementPlan} />
          <ReportList title="Improvement suggestions" items={report.improvementSuggestions} />
        </section>

        <section style={{ ...cardStyle, marginTop: 18 }}>
          <h2 style={{ marginTop: 0 }}>Question-by-question scores</h2>
          {interview.questions.map((item, index) => (
            <article key={item.questionId} style={{ padding: "16px 0", borderTop: "1px solid #263248" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <strong>Question {index + 1} · {item.category}</strong>
                <strong style={{ color: "#a5b4fc" }}>{item.evaluation?.score ?? "Skipped"}</strong>
              </div>
              <p style={textMuted}>{item.text}</p>
              {item.evaluation?.feedback && <p style={{ color: "#cbd5e1" }}>{item.evaluation.feedback}</p>}
            </article>
          ))}
          <p style={{ color: "#c7d2fe" }}><strong>Recommendation:</strong> {report.hiringRecommendation}</p>
        </section>
      </div>
    </main>
  );
}

function ReportList({ title, items = [] }) {
  return (
    <article style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {items.length ? (
        <ul style={{ ...textMuted, paddingLeft: 20 }}>
          {items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}
        </ul>
      ) : <p style={textMuted}>No recommendations available.</p>}
    </article>
  );
}

export default function AIInterviewFlow({ onBack }) {
  const [mode, setMode] = useState("landing");
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [interview, setInterview] = useState(null);

  const refreshHistory = async () => {
    setHistoryError("");
    const result = await getInterviews();
    setHistory(result);
  };

  useEffect(() => {
    let active = true;
    getInterviews()
      .then((result) => { if (active) setHistory(result); })
      .catch((error) => { if (active) setHistoryError(error.message || "Unable to load interview history."); })
      .finally(() => { if (active) setLoadingHistory(false); });
    return () => { active = false; };
  }, []);

  const handleCreate = async (configuration) => {
    const createdInterview = await createInterview(configuration);
    setInterview(createdInterview);
    setMode("session");
    refreshHistory().catch((error) => setHistoryError(error.message));
  };

  const handleOpenInterview = async (interviewId) => {
    setHistoryError("");
    try {
      const selectedInterview = await getInterview(interviewId);
      setInterview(selectedInterview);
      setMode(selectedInterview.status === "evaluated" ? "report" : "session");
    } catch (error) {
      setHistoryError(error.message || "Unable to open this interview.");
    }
  };

  const handleDeleteInterview = async (interviewId) => {
    if (!window.confirm("Delete this interview and its report? This cannot be undone.")) return;
    setHistoryError("");
    try {
      await deleteInterview(interviewId);
      setHistory((items) => items.filter((item) => item._id !== interviewId));
    } catch (error) {
      setHistoryError(error.message || "Unable to delete this interview.");
    }
  };

  const handleFinish = async (interviewId) => {
    const completedInterview = await finishInterview(interviewId);
    await refreshHistory().catch((error) => setHistoryError(error.message));
    return completedInterview;
  };

  if (mode === "setup") {
    return <InterviewSetup onBack={() => setMode("landing")} onStart={handleCreate} />;
  }
  if (mode === "session" && interview) {
    return (
      <InterviewSession
        interview={interview}
        onInterviewChange={setInterview}
        onFinish={handleFinish}
        onCompleted={(completedInterview) => {
          setInterview(completedInterview);
          setMode("report");
        }}
        onBack={() => {
          setMode("landing");
          refreshHistory().catch((error) => setHistoryError(error.message));
        }}
      />
    );
  }
  if (mode === "report" && interview) {
    return <InterviewReport interview={interview} onBack={() => setMode("landing")} />;
  }

  return (
    <AIInterviewLanding
      onBack={onBack}
      onStart={() => setMode("setup")}
      history={history}
      loadingHistory={loadingHistory}
      historyError={historyError}
      onOpenInterview={handleOpenInterview}
      onDeleteInterview={handleDeleteInterview}
    />
  );
}
