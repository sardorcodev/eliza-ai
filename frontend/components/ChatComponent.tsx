"use client";

// components/ChatComponent.tsx
// ─────────────────────────────────────────────────────────────────────────────
// The core chat UI.  Handles:
//   • Displaying the message thread (user + ELIZA bubbles)
//   • Sending messages to the FastAPI backend
//   • 1-second "thinking" delay + three-dot typing indicator
//   • Typewriter effect for ELIZA responses (30 ms / char)
//   • Auto-scroll to latest message
//   • Auto-expanding textarea (Enter = send, Shift+Enter = newline)
//   • Framer Motion entry animations for every message
// ─────────────────────────────────────────────────────────────────────────────

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, BrainCircuit, Send, User } from "lucide-react";
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn, generateId } from "@/lib/utils";
import type { Message } from "@/types/chat";


// ── Constants ─────────────────────────────────────────────────────────────────
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Milliseconds between each character in the typewriter effect */
const TYPEWRITER_SPEED_MS = 28;

/** Delay before ELIZA starts "typing" — simulates thinking */
const THINKING_DELAY_MS = 950;

// ── ELIZA greeting shown when a new chat session is initialized ───────────────
const ELIZA_GREETING: Message = {
  id: "greeting",
  role: "eliza",
  content: "Hello. I am ELIZA. How can I help you today?",
  timestamp: new Date(),
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface ChatComponentProps {
  /** Active backend session ID (uuid) */
  sessionId: string;
  /** Called when the first user message is sent (to generate sidebar title) */
  onFirstMessage?: (msg: string) => void;
  /** Reset key — changing this resets the message thread */
  resetKey: number;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ChatComponent({
  sessionId,
  onFirstMessage,
  resetKey,
}: ChatComponentProps) {
  // ── State ──────────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<Message[]>([ELIZA_GREETING]);
  const [inputText, setInputText] = useState("");
  const [isThinking, setIsThinking] = useState(false);   // show typing dots
  const [isStreaming, setIsStreaming] = useState(false);  // typewriter in progress
  const [error, setError] = useState<string | null>(null);

  // Tracks whether the very first user message has been sent
  const firstMessageSent = useRef(false);

  // Ref to scroll the message list to the bottom
  const bottomRef = useRef<HTMLDivElement>(null);
  // Ref to the textarea (for focusing after send)
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // AbortController for in-flight fetch requests
  const abortRef = useRef<AbortController | null>(null);
  // Interval ref for the typewriter effect
  const typewriterRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Reset on new chat ──────────────────────────────────────────────────────
  useEffect(() => {
    // Abort any in-progress request/typewriter
    abortRef.current?.abort();
    if (typewriterRef.current) clearInterval(typewriterRef.current);

    setMessages([{ ...ELIZA_GREETING, id: generateId(), timestamp: new Date() }]);
    setInputText("");
    setIsThinking(false);
    setIsStreaming(false);
    setError(null);
    firstMessageSent.current = false;
    textareaRef.current?.focus();
  }, [resetKey]);

  // ── Auto-scroll to bottom ──────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  // ── Send message ───────────────────────────────────────────────────────────
  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isThinking || isStreaming) return;

    setError(null);

    // ① Add user message immediately
    const userMsg: Message = {
      id: generateId(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");

    // Notify parent of first message (for sidebar title)
    if (!firstMessageSent.current) {
      firstMessageSent.current = true;
      onFirstMessage?.(text);
    }

    // ② Show typing indicator after a short delay
    setIsThinking(true);
    await delay(THINKING_DELAY_MS);
    setIsThinking(false);

    // ③ Call FastAPI
    abortRef.current = new AbortController();
    let reply = "";
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, session_id: sessionId }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        throw new Error(`Server error ${res.status}`);
      }

      const data = await res.json();
      reply = data.response as string;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError("Could not reach the ELIZA server. Is the backend running on port 8000?");
      return;
    }

    // ④ Add an empty ELIZA message shell, then typewrite into it
    const elizaId = generateId();
    setMessages((prev) => [
      ...prev,
      { id: elizaId, role: "eliza", content: "", timestamp: new Date(), isStreaming: true },
    ]);

    setIsStreaming(true);
    let charIndex = 0;
    typewriterRef.current = setInterval(() => {
      charIndex++;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === elizaId
            ? { ...m, content: reply.slice(0, charIndex) }
            : m
        )
      );

      if (charIndex >= reply.length) {
        clearInterval(typewriterRef.current!);
        // Mark streaming done
        setMessages((prev) =>
          prev.map((m) =>
            m.id === elizaId ? { ...m, isStreaming: false } : m
          )
        );
        setIsStreaming(false);
        textareaRef.current?.focus();
      }
    }, TYPEWRITER_SPEED_MS);
  }, [inputText, isThinking, isStreaming, sessionId, onFirstMessage]);

  // ── Keyboard handler (Enter = send, Shift+Enter = newline) ─────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = inputText.trim().length > 0 && !isThinking && !isStreaming;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-[#0d0d0d]">

      {/* ── Message list ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-6
                      scrollbar-thin scrollbar-thumb-white/10">
        <div className="mx-auto w-full max-w-3xl space-y-6">

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {/* Typing indicator */}
          <AnimatePresence>
            {isThinking && <TypingIndicator />}
          </AnimatePresence>

          {/* Error toast */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-2 rounded-lg border border-red-500/20
                           bg-red-500/10 px-4 py-3 text-sm text-red-400"
              >
                <AlertCircle size={15} className="shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scroll anchor */}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* ── Input bar ─────────────────────────────────────────────────────── */}
      <div className="shrink-0 px-4 pb-6 pt-2">
        <div className="mx-auto w-full max-w-3xl">
          <div
            className={cn(
              "flex items-end gap-3 rounded-2xl border px-4 py-3",
              "bg-[#1a1a1a] shadow-lg transition-colors duration-150",
              canSend || isThinking
                ? "border-indigo-500/40"
                : "border-white/8"
            )}
          >
            <Textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message ELIZA…"
              disabled={isThinking || isStreaming}
              className="max-h-[200px] flex-1"
              aria-label="Chat input"
            />
            <Button
              size="icon"
              variant={canSend ? "default" : "ghost"}
              onClick={handleSend}
              disabled={!canSend}
              className={cn(
                "shrink-0 rounded-xl transition-all duration-150",
                canSend ? "scale-100" : "scale-95 opacity-40"
              )}
              aria-label="Send message"
            >
              <Send size={16} />
            </Button>
          </div>

          <p className="mt-2 text-center text-[11px] text-gray-700 select-none">
            1966 Classic logic in a 2026 suit. Developed with ❤️ by {" "}
            <a href="https://linktr.ee/sardorcodev" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">sardorcodev</a>
          </p>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// MessageBubble
// ═════════════════════════════════════════════════════════════════════════════
function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "flex w-full items-start gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-indigo-600/80 text-white"
            : "bg-emerald-800/60 text-emerald-300 ring-1 ring-emerald-600/30"
        )}
      >
        {isUser ? (
          <User size={14} />
        ) : (
          <BrainCircuit size={14} />
        )}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          "group relative max-w-[80%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
          isUser
            ? "rounded-tr-sm bg-[#1e3a5c] text-gray-100"
            : "rounded-tl-sm bg-[#1f1f1f] text-gray-100"
        )}
      >
        {/* Message text */}
        <p className="whitespace-pre-wrap break-words">
          {message.content}
          {/* Blinking cursor while typewriter is active */}
          {message.isStreaming && (
            <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5
                             animate-[blink_0.8s_step-end_infinite] bg-indigo-400" />
          )}
        </p>

        {/* Timestamp (appears on hover) */}
        <span
          className={cn(
            "pointer-events-none absolute -bottom-5 text-[11px] text-gray-600",
            "opacity-0 group-hover:opacity-100 transition-opacity duration-150",
            isUser ? "right-1" : "left-1"
          )}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </motion.div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// TypingIndicator — three pulsing dots
// ═════════════════════════════════════════════════════════════════════════════
function TypingIndicator() {
  return (
    <motion.div
      key="typing"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-3"
    >
      {/* ELIZA avatar */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                      bg-emerald-800/60 text-emerald-300 ring-1 ring-emerald-600/30">
        <BrainCircuit size={14} />
      </div>

      {/* Dots bubble */}
      <div className="rounded-2xl rounded-tl-sm bg-[#1f1f1f] px-4 py-3.5">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="block h-2 w-2 rounded-full bg-gray-400"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.18,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Helper ────────────────────────────────────────────────────────────────────
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
