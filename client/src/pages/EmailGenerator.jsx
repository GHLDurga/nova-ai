import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const EmailGenerator = () => {
  const { token } = useAuth();

  const [prompt, setPrompt] = useState("");
  const [recipient, setRecipient] = useState("");
  const [tone, setTone] = useState("professional");

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generateEmail = async () => {
    if (!prompt.trim()) {
      setError("Please describe the email you want.");
      return;
    }

    if (!token) {
      setError("Please login to use Email Generator.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setEmail("");
      setCopied(false);

      const response = await fetch(`${API_URL}/ai/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          recipient,
          tone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate email"
        );
      }

      setEmail(data.output || "");
    } catch (error) {
      console.error("Email Generator Error:", error);

      setError(
        error.message || "Failed to generate email"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyEmail = async () => {
    if (!email) return;

    await navigator.clipboard.writeText(email);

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
      <h1>AI Email Generator</h1>

      <p style={{ color: "#666" }}>
        Create professional emails instantly with AI.
      </p>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          marginTop: "25px",
          borderRadius: "16px",
          boxShadow:
            "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <label>
          <strong>What should the email be about?</strong>
        </label>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Example: Write an email requesting leave from my professor for two days."
          rows={6}
          style={{
            width: "100%",
            marginTop: "10px",
            padding: "14px",
            borderRadius: "10px",
            border: "1px solid #ddd",
            boxSizing: "border-box",
            resize: "vertical",
          }}
        />

        <label
          style={{
            display: "block",
            marginTop: "20px",
            fontWeight: "600",
          }}
        >
          Recipient
        </label>

        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Example: Professor, Manager, HR"
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "8px",
            borderRadius: "10px",
            border: "1px solid #ddd",
            boxSizing: "border-box",
          }}
        />

        <label
          style={{
            display: "block",
            marginTop: "20px",
            fontWeight: "600",
          }}
        >
          Tone
        </label>

        <select
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "8px",
            borderRadius: "10px",
            border: "1px solid #ddd",
          }}
        >
          <option value="professional">
            Professional
          </option>

          <option value="formal">
            Formal
          </option>

          <option value="friendly">
            Friendly
          </option>

          <option value="casual">
            Casual
          </option>

          <option value="apologetic">
            Apologetic
          </option>
        </select>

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
          onClick={generateEmail}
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
            cursor: loading
              ? "not-allowed"
              : "pointer",
          }}
        >
          {loading
            ? "Generating Email..."
            : "Generate Email"}
        </button>
      </div>

      {email && (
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
            <h2>Generated Email</h2>

            <button
              onClick={copyEmail}
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "Arial, sans-serif",
              lineHeight: "1.7",
              marginTop: "20px",
            }}
          >
            {email}
          </pre>
        </div>
      )}
    </div>
  );
};

export default EmailGenerator;