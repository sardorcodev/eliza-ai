// types/chat.ts
// Shared TypeScript interfaces used across components.

/** A single message in the chat thread */
export interface Message {
  id: string;
  role: "user" | "eliza";
  /** The text content — may be partially filled during typewriter animation */
  content: string;
  timestamp: Date;
  /** True while the typewriter effect is still rendering this message */
  isStreaming?: boolean;
}

/** A mocked past-session entry shown in the sidebar */
export interface SessionEntry {
  id: string;
  title: string;
  preview: string;
  timestamp: Date;
}

/** FastAPI /chat request body */
export interface ChatRequest {
  message: string;
  session_id: string;
}

/** FastAPI /chat response body */
export interface ChatResponse {
  response: string;
  session_id: string;
}

/** FastAPI /session/new response body */
export interface NewSessionResponse {
  session_id: string;
  greeting: string;
}
