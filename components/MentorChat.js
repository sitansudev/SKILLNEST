"use client";

import { useRef, useState } from "react";

const STARTERS = [
  "Help me make a revision plan for my next science exam.",
  "Explain a difficult topic step by step.",
  "Give me a hint without giving away the full answer.",
];

export default function MentorChat({ studentName }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: `Hi ${studentName.split(" ")[0]} — what are you studying today? I can explain a concept, help you plan revision, or give you a useful hint.` },
  ]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  async function send(rawQuestion) {
    const content = rawQuestion.trim();
    if (!content || pending) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setQuestion("");
    setError("");
    setPending(true);

    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-12) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Nest Mentor could not respond.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
    } catch (requestError) {
      setError(requestError.message || "Nest Mentor could not respond.");
    } finally {
      setPending(false);
      inputRef.current?.focus();
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    send(question);
  }

  return (
    <section className="mt-8 overflow-hidden rounded border border-line bg-white" aria-label="Nest Mentor conversation">
      <div className="max-h-[30rem] space-y-4 overflow-y-auto p-5" aria-live="polite">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-auto max-w-[85%] rounded bg-navy-900 px-4 py-3 text-sm leading-6 text-white" : "max-w-[90%] rounded border border-line bg-surface px-4 py-3 text-sm leading-6 whitespace-pre-wrap"}>
            <p className="mb-1 text-xs font-medium opacity-70">{message.role === "user" ? "You" : "Nest Mentor"}</p>
            {message.content}
          </div>
        ))}
        {pending && <p className="text-sm text-muted">Nest Mentor is thinking…</p>}
      </div>

      <div className="border-t border-line p-4">
        {messages.length === 1 && (
          <div className="mb-4 flex flex-wrap gap-2" aria-label="Suggested questions">
            {STARTERS.map((starter) => (
              <button key={starter} type="button" className="btn-secondary text-left" onClick={() => send(starter)} disabled={pending}>{starter}</button>
            ))}
          </div>
        )}
        {error && <p role="alert" className="mb-3 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        <form onSubmit={onSubmit} className="flex gap-2">
          <label htmlFor="mentor-question" className="sr-only">Ask Nest Mentor</label>
          <textarea
            ref={inputRef}
            id="mentor-question"
            className="input min-h-11 resize-y"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="For example: explain Newton’s second law with a simple example"
            maxLength={2000}
            disabled={pending}
          />
          <button type="submit" className="btn-primary self-end" disabled={pending || !question.trim()}>{pending ? "Thinking…" : "Ask"}</button>
        </form>
      </div>
    </section>
  );
}
