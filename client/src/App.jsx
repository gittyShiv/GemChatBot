import React, { useState, useRef, useEffect } from "react";
import SearchBar from "./components/SearchBar";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import "./greeting.css"; // small CSS that controls the hide/transition of the greeting

export default function App() {
  const [userName] = useState("SHIVAM");
  const [messages, setMessages] = useState([]); // { id, role: 'user'|'assistant', text?, image?, loading? }
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000";
  const chatRef = useRef(null);

  // Auto-scroll so the TOP of the latest assistant/loading message is visible.
  useEffect(() => {
    const container = chatRef.current;
    if (!container) return;

    const assistantEls = container.querySelectorAll(".message.assistant");
    const lastAssistant = assistantEls.length ? assistantEls[assistantEls.length - 1] : null;

    if (lastAssistant) {
      lastAssistant.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  function pushMessage(msg) {
    setMessages((m) => [...m, msg]);
  }

  function replaceLoadingMessage(loadingId, newMsg) {
    setMessages((prev) => prev.map((m) => (m.id === loadingId ? newMsg : m)));
  }

  async function handleSend({ prompt, mode }) {
    if (!prompt || !prompt.trim()) return;

    const userId = `u-${Date.now()}`;
    pushMessage({ id: userId, role: "user", text: prompt });

    const loadingId = `l-${Date.now()}`;
    pushMessage({ id: loadingId, role: "assistant", loading: true, text: "Thinking..." });

    try {
      if (mode === "image") {
        const resp = await fetch(`${apiUrl}/api/generate-image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });

        if (resp.status === 429) {
          const data = await resp.json().catch(() => ({}));
          const retryMsg = data?.retryAfterSeconds ? ` Try again in ~${data.retryAfterSeconds}s.` : "";
          replaceLoadingMessage(loadingId, {
            id: `a-${Date.now()}`,
            role: "assistant",
            text:
              `Image quota/rate limit reached.${retryMsg} You can try again later, switch to text output, or enable/upgrade billing & request more quota.`,
          });
          return;
        }

        const data = await resp.json().catch(() => ({}));
        if (data?.image) {
          replaceLoadingMessage(loadingId, { id: `a-${Date.now()}`, role: "assistant", image: data.image });
        } else {
          const msgText = data?.note || (data?.debug ? `Debug: ${JSON.stringify(data.debug)}` : "No image returned.");
          replaceLoadingMessage(loadingId, { id: `a-${Date.now()}`, role: "assistant", text: msgText });
        }
      } else {
        const resp = await fetch(`${apiUrl}/api/generate-text`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });
        const data = await resp.json().catch(() => ({}));
        const assistantText = data?.text || (data?.debug ? `Debug: ${JSON.stringify(data.debug)}` : "");
        if (!assistantText) {
          replaceLoadingMessage(loadingId, { id: `a-${Date.now()}`, role: "assistant", text: "No answer returned from server. Check server logs." });
        } else {
          replaceLoadingMessage(loadingId, { id: `a-${Date.now()}`, role: "assistant", text: assistantText });
        }
      }
    } catch (err) {
      console.error("Generation error:", err);
      replaceLoadingMessage(loadingId, { id: `a-${Date.now()}`, role: "assistant", text: "Error contacting server." });
    }
  }

  const isLoading = messages.some((m) => m.loading);
  const hasMessages = messages.length > 0; // used to hide the greeting when chat starts

  return (
    <div className="app-root">
      <div className="top-bar">
        <div className="left-icons">🚀 <span className="app-name">MiniChatbot</span></div>
      </div>

      <div className="center">
        {/* greeting-wrap will be visible initially and then collapse when messages appear */}
        <div className={`greeting-wrap ${hasMessages ? "hidden" : ""}`}>
          <h1 className="greeting">Good evening, {userName}</h1>
          <h2 className="subgreeting">What can I help you with today?</h2>
        </div>

        {/* Chat area appears above the input */}
        <div className="chat-area" ref={chatRef} aria-live="polite" role="log">
          {messages.map((m) =>
            m.image ? (
              <div key={m.id} className="message assistant message-image">
                <img src={m.image} alt="generated" style={{ maxWidth: 420, width: "100%", height: "auto", borderRadius: 12 }} />
              </div>
            ) : m.loading ? (
              <div key={m.id} className="message assistant loading">
                <div className="loading-row">
                  <div className="dot-spinner" aria-hidden></div>
                  <div className="loading-text">{m.text || "Thinking..."}</div>
                </div>
              </div>
            ) : m.role === "user" ? (
              <div key={m.id} className="message user">
                <div className="message-plain">{m.text}</div>
              </div>
            ) : (
              <div key={m.id} className="message assistant">
                <div className="message-prose">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
                    {m.text || ""}
                  </ReactMarkdown>
                </div>
              </div>
            )
          )}
        </div>

        {/* Input area */}
        <SearchBar onSend={handleSend} loading={isLoading} />
      </div>
    </div>
  );
}