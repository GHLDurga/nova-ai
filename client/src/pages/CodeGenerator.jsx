
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const CodeGenerator = () => {
  const { token } = useAuth();

  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generateCode = async () => {
    if (!prompt.trim()) {
      setError("Please describe the code you want to generate.");
      return;
    }

    if (!token) {
      setError("Please login to use the Code Generator.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setCode("");
      setCopied(false);

      const response = await fetch(`${API_URL}/ai/code`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          language,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate code"
        );
      }

      setCode(data.output || "");
    } catch (error) {
      console.error("Code Generator Error:", error);

      setError(
        error.message || "Failed to generate code"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <div style={{ marginBottom: "30px" }}>
        <h1
          style={{
            fontSize: "32px",
            marginBottom: "10px",
          }}
        >
          AI Code Generator
        </h1>

        <p style={{ color: "#666" }}>
          Generate code using natural language with AI.
        </p>
      </div>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          borderRadius: "16px",
          boxShadow:
            "0 4px 20px rgba(0,0,0,0.08)",
          marginBottom: "25px",
        }}
      >
        <label
          style={{
            display: "block",
            fontWeight: "600",
            marginBottom: "10px",
          }}
        >
          Describe the code you want
        </label>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Example: Create a binary search function in C++"
          rows={6}
          style={{
            width: "100%",
            padding: "15px",
            border: "1px solid #ddd",
            borderRadius: "10px",
            fontSize: "15px",
            resize: "vertical",
            boxSizing: "border-box",
          }}
        />

        <div
          style={{
            marginTop: "20px",
            marginBottom: "20px",
          }}
        >
          <label
            style={{
              display: "block",
              fontWeight: "600",
              marginBottom: "10px",
            }}
          >
            Programming Language
          </label>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ddd",
              borderRadius: "10px",
              fontSize: "15px",
              background: "#fff",
            }}
          >
            <option value="javascript">
              JavaScript
            </option>

            <option value="typescript">
              TypeScript
            </option>

            <option value="python">
              Python
            </option>

            <option value="cpp">
              C++
            </option>

            <option value="c">
              C
            </option>

            <option value="java">
              Java
            </option>

            <option value="html">
              HTML
            </option>

            <option value="css">
              CSS
            </option>

            <option value="sql">
              SQL
            </option>
          </select>
        </div>

        {error && (
          <div
            style={{
              padding: "12px",
              marginBottom: "15px",
              background: "#fee2e2",
              color: "#b91c1c",
              borderRadius: "8px",
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={generateCode}
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            border: "none",
            borderRadius: "10px",
            background: loading
              ? "#9ca3af"
              : "#111827",
            color: "#fff",
            fontSize: "16px",
            fontWeight: "600",
            cursor: loading
              ? "not-allowed"
              : "pointer",
          }}
        >
          {loading
            ? "Generating Code..."
            : "Generate Code"}
        </button>
      </div>

      {code && (
        <div
          style={{
            background: "#111827",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow:
              "0 4px 20px rgba(0,0,0,0.12)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "15px 20px",
              background: "#1f2937",
            }}
          >
            <strong style={{ color: "#fff" }}>
              Generated Code
            </strong>

            <button
              onClick={copyCode}
              style={{
                padding: "8px 14px",
                border: "none",
                borderRadius: "7px",
                background: "#fff",
                color: "#111827",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              {copied ? "Copied!" : "Copy Code"}
            </button>
          </div>

          <pre
            style={{
              margin: 0,
              padding: "25px",
              color: "#f9fafb",
              overflowX: "auto",
              fontSize: "14px",
              lineHeight: "1.6",
              whiteSpace: "pre-wrap",
            }}
          >
            <code>{code}</code>
          </pre>
        </div>
      )}
    </div>
  );
};

export default CodeGenerator;

