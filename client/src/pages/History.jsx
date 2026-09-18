import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const History = () => {
  const { token } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/history`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch history"
        );
      }

      setHistory(data.history || []);
    } catch (error) {
      console.error("History error:", error);
      setError(
        error.message || "Failed to load history"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  const deleteHistory = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this history item?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/history/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete history"
        );
      }

      setHistory((prev) =>
        prev.filter((item) => item._id !== id)
      );
    } catch (error) {
      console.error("Delete history error:", error);
      alert(error.message);
    }
  };

  const downloadImage = (image, id) => {
    const link = document.createElement("a");

    link.href = image;
    link.download = `nova-ai-image-${id}.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div style={{ padding: "40px" }}>
        <h1>History</h1>
        <p>Loading your history...</p>
      </div>
    );
  }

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
          AI History
        </h1>

        <p style={{ color: "#666" }}>
          View your previous AI generations.
        </p>
      </div>

      {error && (
        <div
          style={{
            padding: "15px",
            background: "#fee2e2",
            color: "#b91c1c",
            borderRadius: "10px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      {!error && history.length === 0 && (
        <div
          style={{
            padding: "50px",
            textAlign: "center",
            background: "#fff",
            borderRadius: "16px",
            boxShadow:
              "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <h2>No history yet</h2>

          <p style={{ color: "#666" }}>
            Generate your first AI image or chat
            response.
          </p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "24px",
        }}
      >
        {history.map((item) => (
          <div
            key={item._id}
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px",
              boxShadow:
                "0 4px 20px rgba(0,0,0,0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "15px",
              }}
            >
              <strong>
                {item.tool === "image"
                  ? "🖼️ Image"
                  : item.tool === "chat"
                  ? "💬 Chat"
                  : item.tool}
              </strong>

              <span
                style={{
                  color: "#777",
                  fontSize: "12px",
                }}
              >
                {new Date(
                  item.createdAt
                ).toLocaleDateString()}
              </span>
            </div>

            {item.tool === "image" ? (
              <>
                <img
                  src={item.output}
                  alt={item.input}
                  style={{
                    width: "100%",
                    aspectRatio: "1 / 1",
                    objectFit: "cover",
                    borderRadius: "12px",
                    marginBottom: "15px",
                  }}
                />

                <p
                  style={{
                    fontSize: "14px",
                    color: "#555",
                    marginBottom: "15px",
                  }}
                >
                  {item.input}
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                  }}
                >
                  <button
                    onClick={() =>
                      downloadImage(
                        item.output,
                        item._id
                      )
                    }
                    style={{
                      flex: 1,
                      padding: "10px",
                      border: "none",
                      borderRadius: "8px",
                      background: "#111827",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Download
                  </button>

                  <button
                    onClick={() =>
                      deleteHistory(item._id)
                    }
                    style={{
                      padding: "10px 15px",
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      background: "#fff",
                      color: "#dc2626",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </>
            ) : (
              <>
                <p
                  style={{
                    fontWeight: "600",
                    marginBottom: "10px",
                  }}
                >
                  Input
                </p>

                <p
                  style={{
                    color: "#555",
                    fontSize: "14px",
                  }}
                >
                  {item.input}
                </p>

                <p
                  style={{
                    fontWeight: "600",
                    marginTop: "15px",
                    marginBottom: "10px",
                  }}
                >
                  Output
                </p>

                <p
                  style={{
                    color: "#555",
                    fontSize: "14px",
                    maxHeight: "150px",
                    overflow: "auto",
                  }}
                >
                  {item.output}
                </p>

                <button
                  onClick={() =>
                    deleteHistory(item._id)
                  }
                  style={{
                    marginTop: "15px",
                    padding: "10px 15px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    background: "#fff",
                    color: "#dc2626",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default History;