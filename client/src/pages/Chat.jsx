import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  Copy,
  Trash2,
  Sparkles,
  User,
  Bot,
  Loader2,
  RefreshCw,
  Plus,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const Chat = () => {
  const { token } = useAuth();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (text = message) => {
    if (!text.trim() || loading) return;

    if (!token) {
      setError("Please login first.");
      return;
    }

    const userMessage = text.trim();

    setMessage("");
    setError("");
    setLoading(true);

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    try {
      const response = await fetch(
        `${API_URL}/ai/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: userMessage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate response"
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.output,
        },
      ]);
    } catch (error) {
      console.error("Chat error:", error);

      setError(
        error.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const regenerate = () => {
    if (messages.length < 2 || loading) return;

    const lastUserMessage =
      [...messages]
        .reverse()
        .find((item) => item.role === "user");

    if (!lastUserMessage) return;

    // Remove the previous AI answer
    setMessages((prev) => {
      const lastIndex = prev.length - 1;

      if (
        prev[lastIndex]?.role === "assistant"
      ) {
        return prev.slice(0, lastIndex);
      }

      return prev;
    });

    sendMessage(lastUserMessage.content);
  };

  const clearChat = () => {
    setMessages([]);
    setError("");
  };

  const newChat = () => {
    clearChat();

    setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);
  };

  const suggestions = [
    {
      title: "Explain a concept",
      text: "Explain machine learning in simple words with an example.",
    },
    {
      title: "Write code",
      text: "Write a Python program to reverse a string and explain it.",
    },
    {
      title: "Study help",
      text: "Give me 5 important topics to study for an AI interview.",
    },
    {
      title: "Project ideas",
      text: "Give me 5 practical full-stack AI project ideas.",
    },
  ];

  return (
    <div className="nova-chat-page">

      {/* HEADER */}
      <header className="nova-chat-header">
        <div className="nova-chat-brand">
          <div className="nova-chat-logo">
            <Sparkles size={21} />
          </div>

          <div>
            <h1>Nova AI</h1>
            <p>AI Assistant</p>
          </div>
        </div>

        <div className="nova-chat-actions">

          <div className="ai-status">
            <span className="status-dot"></span>
            Local AI
          </div>

          {messages.length > 0 && (
            <button
              className="chat-new-button"
              onClick={newChat}
            >
              <Plus size={17} />
              New Chat
            </button>
          )}

          {messages.length > 0 && (
            <button
              className="chat-clear-button"
              onClick={clearChat}
              title="Clear conversation"
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </header>

      {/* ERROR */}
      {error && (
        <div className="nova-chat-error">
          {error}
        </div>
      )}

      {/* CHAT AREA */}
      <main className="nova-chat-body">

        {messages.length === 0 ? (
          <div className="nova-welcome">

            <div className="nova-welcome-icon">
              <Sparkles size={34} />
            </div>

            <h2>
              How can I help you?
            </h2>

            <p>
              Ask questions, learn concepts,
              write code, or brainstorm ideas.
            </p>

            <div className="suggestion-grid">
              {suggestions.map(
                (suggestion) => (
                  <button
                    key={suggestion.title}
                    className="suggestion-card"
                    onClick={() =>
                      sendMessage(
                        suggestion.text
                      )
                    }
                  >
                    <strong>
                      {suggestion.title}
                    </strong>

                    <span>
                      {suggestion.text}
                    </span>
                  </button>
                )
              )}
            </div>

          </div>
        ) : (
          <div className="nova-messages">

            {messages.map(
              (item, index) => {
                const isUser =
                  item.role === "user";

                return (
                  <div
                    className={`nova-message ${
                      isUser
                        ? "nova-user-message"
                        : "nova-ai-message"
                    }`}
                    key={index}
                  >

                    <div className="nova-avatar">
                      {isUser ? (
                        <User size={17} />
                      ) : (
                        <Sparkles size={17} />
                      )}
                    </div>

                    <div className="nova-message-main">

                      <div className="nova-message-name">
                        {isUser
                          ? "You"
                          : "Nova AI"}
                      </div>

                      <div className="nova-message-content">

                        {isUser ? (
                          <p>
                            {item.content}
                          </p>
                        ) : (
                          <ReactMarkdown
                            remarkPlugins={[
                              remarkGfm,
                            ]}
                          >
                            {item.content}
                          </ReactMarkdown>
                        )}

                      </div>

                      {!isUser && (
                        <div className="nova-message-actions">

                          <button
                            onClick={() =>
                              copyToClipboard(
                                item.content
                              )
                            }
                          >
                            <Copy size={14} />
                            Copy
                          </button>

                          {index ===
                            messages.length - 1 && (
                            <button
                              onClick={
                                regenerate
                              }
                              disabled={loading}
                            >
                              <RefreshCw
                                size={14}
                              />
                              Regenerate
                            </button>
                          )}

                        </div>
                      )}

                    </div>
                  </div>
                );
              }
            )}

            {loading && (
              <div className="nova-message nova-ai-message">

                <div className="nova-avatar">
                  <Sparkles size={17} />
                </div>

                <div className="nova-message-main">

                  <div className="nova-message-name">
                    Nova AI
                  </div>

                  <div className="nova-thinking">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span>Thinking...</span>
                  </div>

                </div>
              </div>
            )}

            <div ref={messagesEndRef} />

          </div>
        )}
      </main>

      {/* INPUT */}
      <div className="nova-input-area">

        <form
          className="nova-input-wrapper"
          onSubmit={handleSubmit}
        >
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) =>
              setMessage(e.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Message Nova AI..."
            rows={1}
            disabled={loading}
          />

          <button
            type="submit"
            className="nova-send-button"
            disabled={
              loading ||
              !message.trim()
            }
          >
            {loading ? (
              <Loader2
                size={19}
                className="nova-spin"
              />
            ) : (
              <Send size={19} />
            )}
          </button>
        </form>

        <div className="nova-input-hint">
          <span>
            Enter to send
          </span>
          <span>•</span>
          <span>
            Shift + Enter for new line
          </span>
          <span>•</span>
          <span>
            Powered by Ollama
          </span>
        </div>

      </div>
    </div>
  );
};

export default Chat;