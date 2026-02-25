"use client";

// components/Sidebar.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Collapsible sidebar that mirrors the ChatGPT / Gemini navigation panel.
//
// Features:
//   • "New Chat" button that fires a callback to the parent
//   • Animated collapse/expand using Framer Motion
//   • List of mocked past sessions with hover states
//   • Active session highlighting
//   • Bottom settings row
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
  MessageSquare,
  Trash2,
  Settings,
  Info,
  BrainCircuit,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { SessionEntry } from "@/types/chat";

// ── Mock session history shown in the sidebar ────────────────────────────────
const MOCK_SESSIONS: SessionEntry[] = [
  {
    id: "mock-1",
    title: "Feeling overwhelmed at work",
    preview: "I am feeling very stressed about…",
    timestamp: new Date(Date.now() - 5 * 60_000),
  },
  {
    id: "mock-2",
    title: "My mother never understands me",
    preview: "My mother never understood…",
    timestamp: new Date(Date.now() - 2 * 3_600_000),
  },
  {
    id: "mock-3",
    title: "I can't stop dreaming about",
    preview: "I keep dreaming about the past…",
    timestamp: new Date(Date.now() - 26 * 3_600_000),
  },
  {
    id: "mock-4",
    title: "Why can't I be happy?",
    preview: "Why can't I ever be truly happy…",
    timestamp: new Date(Date.now() - 3 * 86_400_000),
  },
  {
    id: "mock-5",
    title: "Trouble with my father",
    preview: "My father and I have never…",
    timestamp: new Date(Date.now() - 7 * 86_400_000),
  },
];

// ── Props ─────────────────────────────────────────────────────────────────────
interface SidebarProps {
  /** Whether the sidebar panel is currently expanded */
  isOpen: boolean;
  /** Toggle sidebar open/closed */
  onToggle: () => void;
  /** Called when user clicks "New Chat" */
  onNewChat: () => void;
  /** The active session ID (highlights the current session) */
  activeSessionId: string | null;
  /** Switch to a different session (mocked) */
  onSelectSession: (id: string) => void;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Sidebar({
  isOpen,
  onToggle,
  onNewChat,
  activeSessionId,
  onSelectSession,
}: SidebarProps) {
  return (
    <>
      {/* ── Collapsed icon rail ─────────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {!isOpen && (
          <motion.aside
            key="rail"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.2 }}
            className="flex h-full w-14 flex-col items-center border-r border-white/5
                       bg-[#111111] py-3 gap-2"
          >
            {/* Expand button */}
            <Tooltip content="Open sidebar" side="right">
              <Button variant="ghost" size="icon" onClick={onToggle}>
                <PanelLeftOpen size={18} />
              </Button>
            </Tooltip>

            {/* New chat */}
            <Tooltip content="New chat" side="right">
              <Button variant="ghost" size="icon" onClick={onNewChat}>
                <SquarePen size={18} />
              </Button>
            </Tooltip>

            <div className="mt-auto flex flex-col gap-2 pb-2">
              <Tooltip content="Settings" side="right">
                <Button variant="ghost" size="icon">
                  <Settings size={18} />
                </Button>
              </Tooltip>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Expanded full sidebar ────────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.aside
            key="panel"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 260 }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="flex h-full flex-col overflow-hidden border-r border-white/5
                       bg-[#111111]"
            style={{ minWidth: 0 }}
          >
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-3 py-3 shrink-0">
              {/* Brand */}
              <div className="flex items-center gap-2 pl-1">
                <BrainCircuit size={20} className="text-indigo-400" />
                <span className="text-sm font-semibold text-gray-100 tracking-tight">
                  ELIZA
                </span>
                <span className="rounded bg-indigo-600/20 px-1.5 py-0.5 text-[10px]
                                 font-bold uppercase tracking-wider text-indigo-400">
                  1966
                </span>
              </div>

              {/* Collapse button */}
              <Tooltip content="Close sidebar" side="right">
                <Button variant="ghost" size="icon" onClick={onToggle}>
                  <PanelLeftClose size={18} />
                </Button>
              </Tooltip>
            </div>

            {/* ── New Chat button ───────────────────────────────────────── */}
            <div className="px-3 pb-3 shrink-0">
              <Button
                variant="secondary"
                className="w-full justify-start gap-2 rounded-lg text-sm font-medium"
                onClick={onNewChat}
              >
                <SquarePen size={15} />
                New Chat
              </Button>
            </div>

            {/* ── Session list ─────────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5
                            scrollbar-thin scrollbar-thumb-white/10">
              <p className="px-2 pt-1 pb-1 text-[11px] font-semibold uppercase
                            tracking-widest text-gray-600">
                Recent
              </p>

              {MOCK_SESSIONS.map((session) => (
                <SessionRow
                  key={session.id}
                  session={session}
                  isActive={activeSessionId === session.id}
                  onClick={() => onSelectSession(session.id)}
                />
              ))}
            </div>

            {/* ── Bottom bar ───────────────────────────────────────────── */}
            <div className="shrink-0 border-t border-white/5 px-3 py-3 space-y-1">
              <Button 
                type="button" 
                onClick={() => window.open("/about")}
                variant="ghost"
                className="w-full justify-start gap-2 text-sm text-gray-400"
              >
                <Info size={15} />
                About ELIZA
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 text-sm text-gray-400"
              >
                <Settings size={15} />
                Settings
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

// ── SessionRow sub-component ──────────────────────────────────────────────────
function SessionRow({
  session,
  isActive,
  onClick,
}: {
  session: SessionEntry;
  isActive: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group w-full rounded-lg px-2.5 py-2 text-left transition-colors duration-100",
        isActive
          ? "bg-white/10 text-gray-100"
          : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
      )}
    >
      <div className="flex items-start gap-2">
        <MessageSquare
          size={13}
          className={cn(
            "mt-0.5 shrink-0",
            isActive ? "text-indigo-400" : "text-gray-600 group-hover:text-gray-400"
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium leading-snug">
            {session.title}
          </p>
          <p className="truncate text-[11px] text-gray-600 leading-snug mt-0.5">
            {formatRelativeTime(session.timestamp)}
          </p>
        </div>

        {/* Trash icon on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              onClick={(e) => {
                e.stopPropagation();
                // In a real app this would delete the session
              }}
              className="shrink-0 rounded p-0.5 text-gray-600 hover:text-red-400
                         hover:bg-red-400/10 transition-colors"
            >
              <Trash2 size={12} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </button>
  );
}
