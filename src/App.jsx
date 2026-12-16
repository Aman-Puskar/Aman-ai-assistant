import { useRef, useState } from "react";
import Header from "./components/Header";
import Intro from "./components/Intro";
import Suggestions from "./components/Suggestions";
import Message from "./components/Message";
import TypingIndicator from "./components/TypingIndicator";
import ChatInput from "./components/ChatInput";

const API_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") ||
  "https://aman-ai-assistant-backed-1.onrender.com";
  
function getAnswer(payload) {
  if (typeof payload === "string") return payload.trim();
  if (!payload || typeof payload !== "object") return "";

  for (const key of ["answer", "response", "result", "output", "text", "message"]) {
    const value = payload[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value && typeof value === "object") {
      const nestedAnswer = getAnswer(value);
      if (nestedAnswer) return nestedAnswer;
    }
  }

  return "";
}

function getFollowUpQuestions(question) {
  const q = question.toLowerCase();
  if (/\b(intern|internship|r systems|ocr)\b/.test(q)) {
    return [
      "What technologies did Aman use during his internship?",
      "How did he improve the document search process?",
      "What was his role in building the RAG system?",
    ];
  }
  if (/\b(project|rag|resume intelligence|text-to-sql|government polic|ai talk)\b/.test(q)) {
    return [
      "How does the Resume Intelligence System combine RAG and Text-to-SQL?",
      "What other AI projects has Aman built?",
      "Which project uses hybrid search?",
    ];
  }
  if (/\b(skill|technology|tech stack|language|tool)\b/.test(q)) {
    return [
      "Which AI and GenAI tools has Aman worked with?",
      "What full-stack technologies does he know?",
      "How has he applied these skills in his projects?",
    ];
  }
  if (/\b(educat|school|academic|degree|college|niet)\b/.test(q)) {
    return [
      "What is Aman studying at NIET?",
      "What academic achievements has he earned?",
      "How does his education connect to his AI work?",
    ];
  }
  return [
    "What projects has Aman built?",
    "What did he do during his internship?",
    "Which AI and full-stack skills does he have?",
  ];
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const scrollRef = useRef(null);

  const busy = loading || typing;
  const scrollDown = () => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  };

  async function send(question, replaceMessageId = null) {
    const q = question.trim();
    if (!q || busy) return;
    if (replaceMessageId === null) {
      setMessages((m) => [...m, { id: Date.now(), role: "user", text: q }]);
    }
    setLoading(true);
    setTimeout(scrollDown, 0);

    const startedAt = Date.now();
    let reply;
    try {
      const res = await fetch(`${API_URL}/response?query=${encodeURIComponent(q)}`);
      const body = await res.text();
      let data = body;
      try {
        data = JSON.parse(body);
      } catch {
        // The API may return a plain-text answer.
      }

      if (!res.ok) {
        const detail = data && typeof data === "object" ? data.detail || data.message : "";
        throw new Error(detail || `The server returned an error (${res.status}).`);
      }
      reply = getAnswer(data);
      if (!reply) {
        const keys = data && typeof data === "object" ? Object.keys(data).join(", ") : "none";
        throw new Error(`The API response did not contain a recognized answer field. Response keys: ${keys || "none"}.`);
      }
    } catch (error) {
      console.error("Chat request failed:", error);
      reply = error instanceof TypeError
        ? "Could not connect to the API."
        : error.message || "Something went wrong. Please try again.";
    }
    setLoading(false);
    setTyping(true);
    const responseMessage = {
      id: replaceMessageId ?? Date.now() + 1,
      role: "assistant",
      text: reply,
      question: q,
      durationSeconds: Math.ceil((Date.now() - startedAt) / 1000),
      animate: true,
      suggestions: getFollowUpQuestions(q),
    };
    setMessages((m) => replaceMessageId === null
      ? [...m, responseMessage]
      : m.map((message) => message.id === replaceMessageId ? responseMessage : message));
  }

  function reset() {
    if (busy) return;
    setMessages([]);
  }

  const empty = messages.length === 0;

  return (
    <div className="app">
      <Header onNewChat={reset} canReset={!empty && !busy} />

      <main className="stage" ref={scrollRef}>
        <div className="column">
          {empty && !introDone && <Intro onDone={() => setIntroDone(true)} />}
          {empty && introDone && (
            <div className="welcome">
              <h2>Ask anything about Aman Puskar</h2>
              <p>His projects, internship, skills, and academic record. Answers come from his resume and project notes.</p>
              <Suggestions onPick={send} disabled={busy} />
            </div>
          )}

          {messages.map((m) => (
            <Message
              key={m.id}
              role={m.role}
              text={m.text}
              animate={m.animate}
              question={m.question}
              durationSeconds={m.durationSeconds}
              suggestions={m.suggestions}
              suggestionsDisabled={busy}
              onPick={send}
              onRegenerate={(question) => send(question, m.id)}
              actionsDisabled={busy}
              onTick={scrollDown}
              onDone={() => setTyping(false)}
            />
          ))}
          {loading && <TypingIndicator />}
        </div>
      </main>

      <footer className="dock">
        <div className="column">
          <ChatInput onSend={send} disabled={busy} />
          <p className="fine">Built with a RAG pipeline: Pinecone for retrieval, an LLM for answers. It can make mistakes.</p>
        </div>
      </footer>
    </div>
  );
}
