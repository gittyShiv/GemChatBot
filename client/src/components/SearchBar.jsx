import React, { useState, useRef, useEffect } from "react";

export default function SearchBar({ onSend, loading = false }) {
  const [value, setValue] = useState("");
  const [mode, setMode] = useState("text"); // 'text' or 'image'
  const textareaRef = useRef(null);

  useEffect(() => {
    autoResize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const max = 280;
    el.style.height = Math.min(el.scrollHeight, max) + "px";
  }

  function handleChange(e) {
    setValue(e.target.value);
    autoResize();
  }

  function submit(e) {
    e?.preventDefault();
    if (!value.trim() || loading) return;
    onSend({ prompt: value.trim(), mode });
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "44px";
    }
  }

  return (
    <div className="search-wrapper">
      <form className="search-box" onSubmit={submit}>
        <textarea
          ref={textareaRef}
          className="search-input"
          placeholder="Ask anything"
          value={value}
          onChange={handleChange}
          rows={1}
          disabled={loading}
        />

        {/* Bottom controls anchored to the bottom of the card */}
        <div className="bottom-row">
          <div className="left-controls">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mode-select"
              aria-label="Response mode"
              disabled={loading}
            >
              <option value="text">Quick response</option>
              <option value="image">Create image</option>
            </select>
          </div>

          <div className="right-controls">
            {/* When loading, show spinner; otherwise show send arrow */}
        <button
          type="submit"
          className="send-circle"
          aria-label="Send"
        >
        <svg
          className="send-arrow"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22,2 15,22 11,13 2,9 22,2"></polygon>
        </svg>
        </button>
          </div>
        </div>
      </form>
    </div>
  );
}