import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import useTypewriter from "../hooks/useTypewriter";

const mdComponents = {
  a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
};

export default function Message({
  role,
  text,
  animate,
  question,
  durationSeconds,
  suggestions,
  suggestionsDisabled,
  onPick,
  onRegenerate,
  actionsDisabled,
  onTick,
  onDone,
}) {
  const [copyLabel, setCopyLabel] = useState("Copy");
  const [feedback, setFeedback] = useState(null);
  const isBot = role === "assistant";
  const shown = useTypewriter(text, isBot && animate, onTick, onDone);
  const typing = isBot && animate && shown.length < text.length;

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("Copied");
    } catch (error) {
      console.error("Could not copy the answer:", error);
      setCopyLabel("Copy failed");
    }
    window.setTimeout(() => setCopyLabel("Copy"), 1800);
  }

  if (!isBot) {
    return (
      <div className="row user">
        <div className="bubble">{text}</div>
      </div>
    );
  }

  return (
    <div className="row bot">
      <div className="avatar">AP</div>
      <div className="content">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
          {shown}
        </ReactMarkdown>
        {typing && <span className="caret" />}
        {!typing && (
          <>
            <div className="message-toolbar">
              {typeof durationSeconds === "number" && (
                <span className="answer-duration" aria-label={`Response time ${durationSeconds} seconds`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  {durationSeconds}s
                </span>
              )}
              <div className="message-actions">
                <button
                  className="message-action"
                  onClick={copyAnswer}
                  disabled={actionsDisabled}
                  title={copyLabel === "Copy" ? "Copy answer" : copyLabel}
                  aria-label={copyLabel === "Copy" ? "Copy answer" : copyLabel}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
                  </svg>
                </button>
                <button
                  className={`message-action ${feedback === "up" ? "active" : ""}`}
                  onClick={() => setFeedback((current) => current === "up" ? null : "up")}
                  disabled={actionsDisabled}
                  title="This answer was helpful"
                  aria-label="This answer was helpful"
                  aria-pressed={feedback === "up"}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8c2 0 3 1 3 3l-1 5h5a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7" />
                  </svg>
                </button>
                <button
                  className={`message-action ${feedback === "down" ? "active" : ""}`}
                  onClick={() => setFeedback((current) => current === "down" ? null : "down")}
                  disabled={actionsDisabled}
                  title="This answer was not helpful"
                  aria-label="This answer was not helpful"
                  aria-pressed={feedback === "down"}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 14V3H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3Zm0 0 5 8c2 0 3-1 3-3l-1-5h5a2 2 0 0 0 2-2l-2-7a2 2 0 0 0-2-2H7" />
                  </svg>
                </button>
                <button
                  className="message-action"
                  onClick={() => onRegenerate(question)}
                  disabled={actionsDisabled}
                  title="Regenerate answer"
                  aria-label="Regenerate answer"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 7v5h-5M4 17v-5h5" />
                    <path d="M6.1 9a7 7 0 0 1 11.6-2L20 12M4 12l2.3 5a7 7 0 0 0 11.6-2" />
                  </svg>
                </button>
              </div>
            </div>
            {suggestions?.length > 0 && (
              <div className="followups">
                <p className="followups-label">Keep exploring</p>
                <div className="suggestions">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      className="chip"
                      onClick={() => onPick(suggestion)}
                      disabled={suggestionsDisabled}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
