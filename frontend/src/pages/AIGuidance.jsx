import { useState } from "react";

const API_BASE = "http://127.0.0.1:8000";

function AIGuidance() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const getGuidance = async () => {
    if (!query.trim()) {
      alert("Please enter your question");
      return;
    }

    setLoading(true);
    setAnswer("");

    try {
      const response = await fetch(
        `${API_BASE}/ai-guidance?query=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();

      if (data.answer) {
        setAnswer(data.answer);
      } else if (data.error) {
        setAnswer(data.error);
      } else {
        setAnswer("No answer received from backend.");
      }
    } catch (error) {
      setAnswer(
        "Backend connection error. Make sure FastAPI is running on http://127.0.0.1:8000"
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1>AI Citizen Guidance</h1>

      <p>
        Ask CivixAI about schemes, emergencies, legal help, jobs, education, or
        civic problems.
      </p>

      <textarea
        rows={5}
        style={{
          width: "100%",
          padding: "12px",
          fontSize: "16px",
          borderRadius: "10px",
        }}
        placeholder="Example: I need help finding government schemes for students"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <br />
      <br />

      <button
        onClick={getGuidance}
        disabled={loading}
        style={{
          padding: "12px 20px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Getting Guidance..." : "Get Real AI Guidance"}
      </button>

      {answer && (
        <div
          style={{
            marginTop: "25px",
            padding: "20px",
            borderRadius: "10px",
            background: "#f3f4f6",
            color: "#111",
          }}
        >
          <h3>CivixAI Response</h3>
          <p style={{ whiteSpace: "pre-line" }}>{answer}</p>
        </div>
      )}
    </div>
  );
}

export default AIGuidance;