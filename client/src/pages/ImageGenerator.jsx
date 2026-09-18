import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const ImageGenerator = () => {
  const { token } = useAuth();

  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [size, setSize] = useState("512");

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError("Please enter an image description.");
      return;
    }

    setLoading(true);
    setError("");
    setImage(null);

    try {
      const response = await fetch(`${API_URL}/ai/image`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
        prompt: prompt.trim(),
        negativePrompt: negativePrompt.trim(),
        width: Number(size),
        height: Number(size),
}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image generation failed");
      }

      setImage(data.image);
    } catch (error) {
      console.error("Image generation error:", error);
      setError(error.message || "Failed to generate image");
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setPrompt("");
    setImage(null);
    setError("");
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
      <div style={{ marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "32px",
            marginBottom: "10px",
          }}
        >
          AI Image Generator
        </h1>

        <p
          style={{
            color: "#666",
            fontSize: "16px",
          }}
        >
          Turn your ideas into images using AI.
        </p>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          marginBottom: "30px",
        }}
      >
        <label
          style={{
            display: "block",
            fontWeight: "600",
            marginBottom: "10px",
          }}
        >
          Describe your image
        </label>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Example: A futuristic city at sunset with flying cars..."
          rows={5}
          style={{
            width: "100%",
            padding: "15px",
            borderRadius: "10px",
            border: "1px solid #ddd",
            resize: "vertical",
            fontSize: "15px",
            boxSizing: "border-box",
          }}
        />
        <div style={{ marginTop: "20px" }}>
  <label
    style={{
      display: "block",
      fontWeight: "600",
      marginBottom: "8px",
    }}
  >
    Negative Prompt
  </label>

  <input
    type="text"
    value={negativePrompt}
    onChange={(e) =>
      setNegativePrompt(e.target.value)
    }
    placeholder="Example: blurry, low quality, distorted"
    style={{
      width: "100%",
      padding: "12px",
      borderRadius: "10px",
      border: "1px solid #ddd",
      fontSize: "15px",
      boxSizing: "border-box",
    }}
  />
</div>
<div style={{ marginTop: "20px" }}>
  <label
    style={{
      display: "block",
      fontWeight: "600",
      marginBottom: "8px",
    }}
  >
    Image Size
  </label>

  <select
    value={size}
    onChange={(e) =>
      setSize(e.target.value)
    }
    style={{
      padding: "12px",
      borderRadius: "10px",
      border: "1px solid #ddd",
      fontSize: "15px",
    }}
  >
    <option value="512">
      512 × 512
    </option>

    <option value="768">
      768 × 768
    </option>

    <option value="1024">
      1024 × 1024
    </option>
  </select>
</div>

        {error && (
          <p
            style={{
              color: "#dc2626",
              marginTop: "12px",
            }}
          >
            {error}
          </p>
        )}

        <div
          style={{
            display: "flex",
            gap: "12px",
            marginTop: "16px",
          }}
        >
          <button
            onClick={generateImage}
            disabled={loading}
            style={{
              padding: "12px 24px",
              border: "none",
              borderRadius: "10px",
              cursor: loading ? "not-allowed" : "pointer",
              background: "#111827",
              color: "#fff",
              fontSize: "15px",
              fontWeight: "600",
            }}
          >
            {loading ? "Generating..." : "Generate Image"}
          </button>

          <button
            onClick={clearImage}
            style={{
              padding: "12px 24px",
              border: "1px solid #ddd",
              borderRadius: "10px",
              cursor: "pointer",
              background: "#fff",
              fontSize: "15px",
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {loading && (
        <div
          style={{
            textAlign: "center",
            padding: "50px",
          }}
        >
          <h3>Creating your image...</h3>
          <p style={{ color: "#666" }}>
            This may take some time.
          </p>
        </div>
      )}

      {image && !loading && (
        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <h2 style={{ marginBottom: "20px" }}>
            Generated Image
          </h2>

          <img
            src={image}
            alt={prompt}
            style={{
              width: "100%",
              maxWidth: "800px",
              display: "block",
              margin: "0 auto",
              borderRadius: "12px",
            }}
          />

          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <a
              href={image}
              download="nova-ai-generated-image.png"
              style={{
                padding: "12px 20px",
                background: "#111827",
                color: "#fff",
                borderRadius: "10px",
                textDecoration: "none",
              }}
            >
              Download Image
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGenerator;