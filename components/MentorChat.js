"use client";

import { useEffect, useRef, useState } from "react";

const MODEL = "Qwen2.5-1.5B-Instruct-q4f32_1-MLC";
const INSTRUCTIONS = "You are Nest Mentor, a supportive science study coach. Explain concepts clearly, use short steps and examples, and offer hints that help students think for themselves. Say when you are unsure. Do not present medical advice or unsafe experiments as authoritative.";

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
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState("");
  const inputRef = useRef(null);
  const engineRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      engineRef.current?.unload();
    };
  }, []);

  async function startMentor() {
    if (status === "loading" || status === "ready") return;
    setError("");
    if (!navigator.gpu) {
      setError("This browser or device does not support WebGPU. Try an up-to-date desktop browser with WebGPU enabled.");
      return;
    }
    setStatus("loading");
    setProgress("Preparing the model…");
    try {
      const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
      const engine = await CreateMLCEngine(MODEL, {
        initProgressCallback: (report) => {
          if (mountedRef.current) setProgress(report.text);
        },
      });
      if (!mountedRef.current) {
        await engine.unload();
        return;
      }
      engineRef.current = engine;
      setStatus("ready");
      setProgress("");
    } catch (loadError) {
      console.error("[mentor load]", loadError);
      if (mountedRef.current) {
        setStatus("idle");
        setError("The model could not load. Check your internet connection and available device memory, then try again. WebGPU must be enabled.");
      }
    }
  }

  async function send(rawQuestion) {
    const content = rawQuestion.trim();
    if (!content || pending || !engineRef.current) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setQuestion("");
    setError("");
    setPending(true);

    try {
      const response = await engineRef.current.chat.completions.create({
        messages: [{ role: "system", content: INSTRUCTIONS }, ...nextMessages.slice(-12)],
        max_tokens: 512,
      });
      const reply = response.choices[0]?.message?.content;
      if (!reply) throw new Error("Nest Mentor returned an empty answer. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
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
      <div className="border-b border-line bg-surface p-4 text-sm text-muted">
        <p>The mentor runs on your device. First use downloads a model of roughly 1 GB or more; it may take several minutes and needs a compatible WebGPU browser and enough memory. Your conversation stays in this browser and is cleared when you leave.</p>
        {status !== "ready" && <button type="button" className="btn-primary mt-3" onClick={startMentor} disabled={status === "loading"}>{status === "loading" ? "Loading model…" : "Start mentor"}</button>}
        {progress && <p className="mt-2" role="status">{progress}</p>}
        {status === "ready" && <p className="mt-2 font-medium text-brand">Mentor ready</p>}
      </div>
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
              <button key={starter} type="button" className="btn-secondary text-left" onClick={() => send(starter)} disabled={pending || status !== "ready"}>{starter}</button>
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
            disabled={pending || status !== "ready"}
          />
          <button type="submit" className="btn-primary self-end" disabled={pending || status !== "ready" || !question.trim()}>{pending ? "Thinking…" : "Ask"}</button>
        </form>
      </div>
    </section>
  );
}
