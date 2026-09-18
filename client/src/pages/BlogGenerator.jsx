import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const BlogGenerator = () => {
  const { token } = useAuth();

  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("medium");

  const [blog, setBlog] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generateBlog = async () => {
    if (!topic.trim()) {
      setError("Please enter a blog topic.");
      return;
    }

    if (!token) {
      setError("Please login to use Blog Generator.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setBlog("");
      setCopied(false);

      const response = await fetch(`${API_URL}/ai/blog`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          topic: topic.trim(),
          tone,
          length,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate blog"
        );
      }

      setBlog(data.output || "");
    } catch (error) {
      console.error("Blog Generator Error:", error);

      setError(
        error.message || "Failed to generate blog"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyBlog = async () => {
    if (!blog) return;

    await navigator.clipboard.writeText(blog);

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
      <h1>AI Blog Generator</h1>

      <p style={{ color: "#666" }}>
        Generate informative and engaging blog articles with AI.
      </p>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          marginTop: "25px",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <label>
          <strong>Blog Topic</strong>
        </label>

        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Example: Benefits of Artificial Intelligence in Education"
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
          <option value="informative">
            Informative
          </option>
          <option value="friendly">
            Friendly
          </option>
          <option value="casual">
            Casual
          </option>
          <option value="academic">
            Academic
          </option>
        </select>

        <label
          style={{
            display: "block",
            marginTop: "20px",
            fontWeight: "600",
          }}
        >
          Length
        </label>

        <select
          value={length}
          onChange={(e) => setLength(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "8px",
            borderRadius: "10px",
            border: "1px solid #ddd",
          }}
        >
          <option value="short">Short</option>
          <option value="medium">Medium</option>
          <option value="long">Long</option>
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
          onClick={generateBlog}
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
            ? "Generating Blog..."
            : "Generate Blog"}
        </button>
      </div>

      {blog && (
        <div
          style={{
            marginTop: "25px",
            background: "#fff",
            padding: "25px",
            borderRadius: "16px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2>Generated Blog</h2>

            <button
              onClick={copyBlog}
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
            {blog}
          </pre>
        </div>
      )}
    </div>
  );
};

export default BlogGenerator;