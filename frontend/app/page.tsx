"use client";

// app/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Root page.  Orchestrates:
//   • Backend session initialisation via POST /session/new
//   • Sidebar open/close state
//   • "New Chat" flow (creates fresh backend session + resets UI)
//   • Passes active sessionId + reset key down to ChatComponent
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, Loader2 } from "lucide-react";

import Sidebar from "@/components/Sidebar";
import ChatComponent from "@/components/ChatComponent";
import { generateId, deriveTitle } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function Home() {
  // ── Sidebar state ──────────────────────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // ── Session state ──────────────────────────────────────────────────────────
  const [sessionId, setSessionId] = useState<string>("");
  const [sessionTitle, setSessionTitle] = useState<string>("New conversation");
  // resetKey increments on every new chat → triggers ChatComponent reset
  const [resetKey, setResetKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  // ── Initialise first session on mount ─────────────────────────────────────
  useEffect(() => {
    startNewSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startNewSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/session/new`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSessionId(data.session_id);
      } else {
        // If backend is unavailable, generate a client-side ID anyway;
        // ChatComponent will show an error on first message.
        setSessionId(generateId());
      }
    } catch {
      setSessionId(generateId());
    } finally {
      setLoading(false);
    }
  }, []);

  // ── New Chat handler ───────────────────────────────────────────────────────
  const handleNewChat = useCallback(async () => {
    setSessionTitle("New conversation");
    setActiveHistoryId(null);
    setResetKey((k) => k + 1);
    await startNewSession();
  }, [startNewSession]);

  // ── First message received → derive sidebar title ──────────────────────────
  const handleFirstMessage = useCallback((msg: string) => {
    setSessionTitle(deriveTitle(msg));
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0d0d0d]">

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        onNewChat={handleNewChat}
        activeSessionId={activeHistoryId}
        onSelectSession={(id) => setActiveHistoryId(id)}
      />

      {/* ── Main content ────────────────────────────────────────────────── */}
      <main className="flex flex-1 flex-col overflow-hidden">

        {/* Top bar */}
        <div className="flex h-12 shrink-0 items-center justify-between
                        border-b border-white/5 bg-[#0d0d0d] px-4">
          <div className="flex items-center gap-2">
            <BrainCircuit size={16} className="text-indigo-400" />
            <AnimatePresence mode="wait">
              <motion.span
                key={sessionTitle}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                className="text-sm font-medium text-gray-300 truncate max-w-xs"
              >
                {sessionTitle}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Model badge */}
          <div className="flex items-center gap-1.5 rounded-full border border-white/8
                          bg-white/5 px-3 py-1 text-[11px] text-gray-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            DOCTOR script · 1966
          </div>
        </div>

        {/* Chat area */}
        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-gray-600">
              <Loader2 size={28} className="animate-spin text-indigo-500" />
              <p className="text-sm">Connecting to ELIZA…</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden">
            <ChatComponent
              sessionId={sessionId}
              onFirstMessage={handleFirstMessage}
              resetKey={resetKey}
            />
          </div>
        )}
      </main>
    </div>
  );
}
