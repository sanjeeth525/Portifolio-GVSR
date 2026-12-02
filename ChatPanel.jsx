import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import {
  MessageCircle,
  X,
  Send,
  Trash2,
  Bot,
  User,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

// ---------------------------------------------------------------------------
// Suggested prompts
// ---------------------------------------------------------------------------
const SUGGESTIONS = [
  "Summarize this dashboard",
  "Which hotel has the highest cancellation rate?",
  "What are the top 3 insights?",
  "Which market segment cancels the most?",
  "How much revenue is at risk?",
  "Which loyalty tier performs best?",
  "Compare deposit types by cancellation rate",
  "What drives cancellations the most?",
];

// ---------------------------------------------------------------------------
// Message bubble
// ---------------------------------------------------------------------------
function MessageBubble({ msg }) {
  const isUser = msg.role === "user";
  const isError = msg.error;

  return (
    <div className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs mt-0.5
          ${isUser
            ? "bg-gradient-to-br from-blue-500 to-violet-600"
            : isError
            ? "bg-red-500/20 text-red-400"
            : "bg-gradient-to-br from-emerald-500 to-teal-600"
          }`}
      >
        {isUser ? <User size={13} /> : <Bot size={13} />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap
          ${isUser
            ? "bg-blue-600 text-white rounded-tr-sm"
            : isError
            ? "bg-red-500/10 border border-red-500/30 text-red-400 rounded-tl-sm"
            : "bg-slate-800 text-slate-100 rounded-tl-sm border border-slate-700/50"
          }`}
      >
        {msg.content || (
          // typing indicator while streaming
          <span className="flex gap-1 items-center py-0.5">
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]" />
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main ChatPanel
// ---------------------------------------------------------------------------
export default function ChatPanel() {
  const { chatContext, loading: dashLoading } = useDashboard();
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  // -------------------------------------------------------------------------
  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || streaming) return;

      const userMsgId = Date.now();
      const assistantMsgId = userMsgId + 1;

      setMessages((prev) => [
        ...prev,
        { id: userMsgId,      role: "user",      content: trimmed },
        { id: assistantMsgId, role: "assistant",  content: "",    streaming: true },
      ]);
      setInput("");
      setStreaming(true);

      try {
        const resp = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            dashboard_context: chatContext ?? {},
            history: messages
              .filter((m) => !m.error)
              .slice(-8)
              .map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        if (!resp.ok) {
          const j = await resp.json().catch(() => ({}));
          throw new Error(j.detail || j.error || `HTTP ${resp.status}`);
        }

        const reader  = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let full   = "";

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop(); // keep incomplete line

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6).trim();
            if (payload === "[DONE]") break;
            try {
              const parsed = JSON.parse(payload);
              if (parsed.error) throw new Error(parsed.error);
              if (parsed.text) {
                full += parsed.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: full } : m
                  )
                );
              }
            } catch (parseErr) {
              if (parseErr.message !== "Unexpected token") throw parseErr;
            }
          }
        }
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: err.message, error: true, streaming: false }
              : m
          )
        );
      } finally {
        setMessages((prev) =>
          prev.map((m) => (m.streaming ? { ...m, streaming: false } : m))
        );
        setStreaming(false);
      }
    },
    [messages, streaming, chatContext]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = () => setMessages([]);

  // -------------------------------------------------------------------------
  return (
    <>
      {/* ── Floating button ─────────────────────────────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open AI assistant"
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl
          flex items-center justify-center transition-all duration-300
          bg-gradient-to-br from-blue-500 to-violet-600
          hover:from-blue-400 hover:to-violet-500
          hover:scale-110 active:scale-95
          ${open ? "rotate-90 opacity-0 pointer-events-none" : ""}`}
      >
        <MessageCircle size={24} className="text-white" />
        {/* Unread ping */}
        {!open && messages.length === 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-950 animate-pulse" />
        )}
      </button>

      {/* ── Backdrop (mobile) ───────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 sm:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Side panel ──────────────────────────────────────────────────── */}
      <div
        className={`fixed inset-y-0 right-0 z-50 flex flex-col
          w-full sm:w-[420px]
          bg-slate-950 border-l border-slate-800 shadow-2xl
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Bot size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white leading-tight">Dashboard AI</h2>
              <p className="text-[10px] text-slate-400">
                {dashLoading
                  ? "Loading dashboard data…"
                  : chatContext
                  ? "Connected to live dashboard data"
                  : "Not connected"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                title="Clear chat"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            )}
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Context status strip */}
        {!dashLoading && chatContext && (
          <div className="px-4 py-1.5 bg-emerald-500/5 border-b border-emerald-500/20 flex-shrink-0">
            <p className="text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              Live data: {chatContext.kpis?.total_bookings?.toLocaleString()} bookings ·{" "}
              {chatContext.kpis?.cancellation_rate}% cancel rate ·{" "}
              ${(chatContext.kpis?.revenue_at_risk / 1_000_000).toFixed(2)}M at risk
            </p>
          </div>
        )}

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-5 pb-4">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center">
                  <Sparkles size={22} className="text-emerald-400" />
                </div>
                <p className="text-sm font-medium text-slate-300">Ask anything about your dashboard</p>
                <p className="text-xs text-slate-500 max-w-[280px]">
                  I have access to all KPIs, charts, and table data currently displayed.
                </p>
              </div>

              {/* Suggestion chips */}
              <div className="w-full grid grid-cols-2 gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    disabled={streaming || dashLoading}
                    className="text-left text-xs text-slate-300 bg-slate-800/80 border border-slate-700/60 hover:border-blue-500/50 hover:bg-slate-700/80 rounded-xl px-3 py-2.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed leading-snug"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => <MessageBubble key={m.id} msg={m} />)
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="flex-shrink-0 border-t border-slate-800 p-3 bg-slate-900/60 backdrop-blur">
          <form onSubmit={handleSubmit} className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Ask about the dashboard… (Enter to send)"
              rows={1}
              disabled={streaming}
              className="flex-1 resize-none bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 placeholder-slate-500 disabled:opacity-50 max-h-32 overflow-y-auto leading-relaxed"
              style={{ minHeight: "40px" }}
            />
            <button
              type="submit"
              disabled={!input.trim() || streaming || dashLoading}
              className="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white flex items-center justify-center transition-colors"
            >
              {streaming ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </form>
          <p className="text-[10px] text-slate-600 mt-1.5 text-center">
            Powered by Claude Haiku · Answers grounded in dashboard data
          </p>
        </div>
      </div>
    </>
  );
}
