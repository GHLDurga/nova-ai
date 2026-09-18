import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const Summarizer = () => {
  const { token } = useAuth();

  const [text, setText] = useState("");
  const [length, setLength] = useState("medium");

  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const summarizeText = async () => {
    if (!text.trim()) {
      setError("Please enter some text to summarize.");
      return;
    }

    if (!token) {
      setError(
        "Please login to use the Summarizer."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSummary("");
      setCopied(false);

      const response = await fetch(
        `${API_URL}/ai/summarize`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            text: text.trim(),
            length,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to summarize text"
        );
      }

      setSummary(data.output || "");
    } catch (error) {
      console.error(
        "Summarizer Error:",
        error
      );

      setError(
        error.message ||
          "Failed to summarize text"
      );
    } finally {
      setLoading(false);
    }
  };

  const copySummary = async () => {
    if (!summary) return;

    await navigator.clipboard.writeText(
      summary
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px",
        maxWidth: "1100px",
        margin: "0 auto",
      }}
    >
      <div style={{ marginBottom: "30px" }}>
        <h1>AI Text Summarizer</h1>

        <p style={{ color: "#666" }}>
          Turn long text into a clear and concise
          summary.
        </p>
      </div>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          borderRadius: "16px",
          boxShadow:
            "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <label>
          <strong>Enter Text</strong>
        </label>

        <textarea
          value={text}
          onChange={(e) =>
            setText(e.target.value)
          }
          placeholder="Paste an article, notes, document text, or any long content here..."
          rows={12}
          style={{
            width: "100%",
            marginTop: "10px",
            padding: "14px",
            borderRadius: "10px",
            border: "1px solid #ddd",
            boxSizing: "border-box",
            resize: "vertical",
            fontSize: "15px",
            lineHeight: "1.5",
          }}
        />

        <div
          style={{
            marginTop: "20px",
          }}
        >
          <label>
            <strong>Summary Length</strong>
          </label>

          <select
            value={length}
            onChange={(e) =>
              setLength(e.target.value)
            }
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "8px",
              borderRadius: "10px",
              border: "1px solid #ddd",
              background: "#fff",
            }}
          >
            <option value="short">
              Short
            </option>

            <option value="medium">
              Medium
            </option>

            <option value="long">
              Detailed
            </option>
          </select>
        </div>

        {error && (
          <div
            style={{
              marginTop: "20px",
              padding: "12px",
              background: "#fee2e2",
              color: "#b91c1c",
              borderRadius: "8px",
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={summarizeText}
          disabled={loading}
          style={{
            width: "100%",
            marginTop: "20px",
            padding: "14px",
            border: "none",
            borderRadius: "10px",
            background: loading
              ? "#9ca3af"
              : "#111827",
            color: "#fff",
            fontWeight: "600",
            fontSize: "16px",
            cursor: loading
              ? "not-allowed"
              : "pointer",
          }}
        >
          {loading
            ? "Summarizing..."
            : "Summarize Text"}
        </button>
      </div>

      {summary && (
        <div
          style={{
            marginTop: "25px",
            background: "#fff",
            padding: "25px",
            borderRadius: "16px",
            boxShadow:
              "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2>Summary</h2>

            <button
              onClick={copySummary}
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              {copied
                ? "Copied!"
                : "Copy Summary"}
            </button>
          </div>

          <div
            style={{
              marginTop: "20px",
              lineHeight: "1.7",
              whiteSpace: "pre-wrap",
              color: "#333",
            }}
          >
            {summary}
          </div>
        </div>
      )}
    </div>
  );
};

export default Summarizer;