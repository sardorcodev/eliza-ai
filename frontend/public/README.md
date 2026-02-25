# ELIZA Web — Full-Stack ChatGPT-Style Interface

> A production-grade web application wrapping the classic 1966 **ELIZA / DOCTOR** chatbot in a
> modern UI inspired by ChatGPT and Gemini.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [Project Structure](#3-project-structure)
4. [Quick Start — Running Locally](#4-quick-start)
   - [4.1 Backend (FastAPI)](#41-backend-fastapi)
   - [4.2 Frontend (Next.js)](#42-frontend-nextjs)
5. [API Reference](#5-api-reference)
6. [Feature Breakdown](#6-feature-breakdown)
7. [Key Design Decisions](#7-key-design-decisions)
8. [Deployment Notes](#8-deployment-notes)

---

## 1. Project Overview

This project transforms the terminal-based **ELIZA** Python script into a full-stack web
application with:

| Layer       | Technology          | Purpose                                        |
|-------------|---------------------|------------------------------------------------|
| AI Engine   | `eliza.py` (Python) | The 1966 DOCTOR-script pattern-matching logic  |
| Backend     | FastAPI + Uvicorn   | REST API, session management, CORS             |
| Frontend    | Next.js 14 (App Router) + TypeScript | Modern React UI              |
| Styling     | Tailwind CSS        | Utility-first dark theme                       |
| Animations  | Framer Motion       | Message entry, sidebar collapse, indicators    |
| Icons       | Lucide React        | Consistent icon system                         |
| UI Primitives | Custom shadcn-style | Button, Textarea, Tooltip                    |

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Browser (Next.js)                     │
│                                                             │
│  ┌──────────────┐   ┌──────────────────────────────────┐   │
│  │   Sidebar    │   │         ChatComponent             │   │
│  │              │   │                                   │   │
│  │ • New Chat   │   │  1. User types → state update     │   │
│  │ • History    │   │  2. POST /chat  →  FastAPI        │   │
│  │   (mocked)   │   │  3. 1s thinking delay + dots      │   │
│  │ • Settings   │   │  4. Typewriter effect (30ms/char) │   │
│  └──────────────┘   └──────────────────────────────────┘   │
│                              │  fetch()                     │
└──────────────────────────────┼──────────────────────────────┘
                               │ HTTP / JSON
┌──────────────────────────────▼──────────────────────────────┐
│                      FastAPI Backend                        │
│                                                             │
│  POST /chat  ──►  get_or_create_session(session_id)        │
│                            │                               │
│                            ▼                               │
│                    Eliza.respond(message)                   │
│                            │                               │
│                   ◄── { response, session_id }             │
│                                                             │
│  Session store: dict[uuid → Eliza instance]                 │
│  (one Eliza instance per browser chat window)               │
└─────────────────────────────────────────────────────────────┘
```

### Session Model

- The frontend calls `POST /session/new` on mount and on every "New Chat" click.
- The returned `session_id` (UUID) is stored in React state and sent with every `/chat` request.
- The backend holds a `dict[str, Eliza]` keyed by session_id, so each tab/window gets its
  own independent ELIZA instance with its own memory queue and response counters.
- Sessions are evicted FIFO when the store exceeds 1,000 entries.

---

## 3. Project Structure

```
eliza-web/
│
├── backend/
│   ├── eliza.py            ← The original ELIZA engine (unchanged)
│   ├── main.py             ← FastAPI app + session management
│   └── requirements.txt
│
└── frontend/
    ├── app/
    │   ├── layout.tsx      ← Root layout: dark theme, Inter font, metadata
    │   ├── page.tsx        ← Orchestrates sidebar ↔ chat, session lifecycle
    │   └── globals.css     ← Tailwind base + custom properties + keyframes
    │
    ├── components/
    │   ├── Sidebar.tsx         ← Collapsible nav with history list
    │   ├── ChatComponent.tsx   ← Message thread, typewriter, typing indicator
    │   └── ui/
    │       ├── button.tsx      ← Shadcn-compatible Button
    │       ├── textarea.tsx    ← Auto-expanding Textarea
    │       └── tooltip.tsx     ← CSS-hover Tooltip
    │
    ├── lib/
    │   └── utils.ts        ← cn(), generateId(), formatRelativeTime(), deriveTitle()
    │
    ├── types/
    │   └── chat.ts         ← Message, SessionEntry, ChatRequest, ChatResponse types
    │
    ├── package.json
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── next.config.mjs
    ├── postcss.config.js
    └── .env.local.example
```

---

## 4. Quick Start

### Prerequisites

| Tool    | Version  | Install                                      |
|---------|----------|----------------------------------------------|
| Python  | ≥ 3.11   | https://python.org                           |
| Node.js | ≥ 18.17  | https://nodejs.org                           |
| npm     | ≥ 9      | bundled with Node.js                         |

---

### 4.1 Backend (FastAPI)

```bash
# ① Navigate to the backend folder
cd eliza-web/backend

# ② Create a virtual environment (recommended)
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# ③ Install dependencies
pip install -r requirements.txt

# ④ Start the development server
uvicorn main:app --reload --port 8000
```

The API will be available at **http://localhost:8000**

Interactive API docs (Swagger UI): **http://localhost:8000/docs**

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [...]
INFO:     Started server process [...]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

---

### 4.2 Frontend (Next.js)

Open a **second terminal**:

```bash
# ① Navigate to the frontend folder
cd eliza-web/frontend

# ② Install Node.js dependencies
npm install

# ③ (Optional) Set backend URL — defaults to http://localhost:8000
cp .env.local.example .env.local

# ④ Start the Next.js development server
npm run dev
```

Open **http://localhost:3000** in your browser.

**Expected output:**
```
▲ Next.js 14.x.x
- Local:   http://localhost:3000
- Network: http://192.168.x.x:3000
✓ Ready in X.Xs
```

> **Both servers must be running simultaneously.**
> Backend on port 8000, frontend on port 3000.

---

## 5. API Reference

### `GET /health`
```json
{ "status": "ok", "sessions_active": 3 }
```

---

### `POST /session/new`
Creates a new Eliza session and returns its UUID + greeting.

**Response:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "greeting": "Hello. I am ELIZA. How can I help you today?"
}
```

---

### `POST /chat`
Sends a user message and returns ELIZA's reply.

**Request body:**
```json
{
  "message": "I am feeling very sad today",
  "session_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "response": "How long have you been feeling very sad today?",
  "session_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### `DELETE /session/{session_id}`
Removes a session from memory.

---

## 6. Feature Breakdown

### Typewriter Effect
`ChatComponent.tsx` uses `setInterval` at **28 ms/character** to fill the ELIZA message
bubble character by character after the API responds. A blinking cursor (CSS keyframe
`blink`) is shown while streaming. The interval is stored in a ref and cleared on unmount
or new-chat reset to prevent memory leaks.

### Typing Indicator
Three dots rendered as `motion.span` elements with staggered `opacity` + `scale` animations
(Framer Motion). They appear after a **950 ms artificial delay** to simulate thinking, and
disappear the moment the API response arrives.

### Collapsible Sidebar
`AnimatePresence` + `motion.aside` with `width` animation (0 → 260px). A narrow icon rail
replaces the full sidebar when collapsed. Mock session history uses `formatRelativeTime()`
for human-friendly timestamps.

### Session Management
Each call to "New Chat" increments `resetKey` in `page.tsx`. `ChatComponent` watches this
value in a `useEffect` that aborts in-flight requests, clears intervals, and resets all
local state — preventing ghost typewriters or stale responses.

### Auto-expanding Textarea
`textarea.tsx` uses `useLayoutEffect` + `scrollHeight` measurement to grow the textarea up
to 200px, then scrolls within. `Enter` sends, `Shift+Enter` inserts a newline.

---

## 7. Key Design Decisions

**Why one Eliza instance per session (not one global)?**
Each Eliza instance stores `memory[]` (past utterances) and `response_counters` (template
cycling state). A single global instance would cause conversations between different browser
tabs to interfere with each other's memory and cycling state.

**Why simulate streaming instead of true streaming?**
ELIZA generates a complete response in microseconds. Real SSE/WebSocket streaming would add
complexity with no UX benefit. The typewriter effect delivers the same perceived experience
(characters appearing progressively) via a simple client-side interval.

**Why inline shadcn-style components instead of running `npx shadcn-ui add`?**
This project ships as a complete, zero-step-required deliverable. The shadcn CLI modifies
`components.json` and reads framework config; reproducing the output inline is more portable
and works without a configured shadcn project.

---

## 8. Deployment Notes

### Backend (e.g., Railway, Render, Fly.io)
```bash
# Procfile or start command:
uvicorn main:app --host 0.0.0.0 --port $PORT
```
Update `allow_origins` in `main.py` to include your production frontend URL.

### Frontend (e.g., Vercel)
```bash
# In Vercel dashboard, set environment variable:
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```
Then push; Vercel auto-detects Next.js and builds/deploys.

---

*Built with the ELIZA engine by Joseph Weizenbaum (MIT, 1966).*
