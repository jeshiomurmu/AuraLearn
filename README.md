<p align="center">
  <img src="docs/images/logo.svg" alt="AuraLearn Logo" width="120" height="120">
</p>

<h1 align="center">AuraLearn</h1>
<p align="center"><strong>Browser-Native AI Tutor • Local-First • Privacy-Focused</strong></p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#screenshots">Screenshots</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#architecture">Architecture</a> •
  <a href="CONTRIBUTING.md">Contributing</a> •
  <a href="LICENSE">License</a>
</p>

---

## Overview

**AuraLearn** is a next-generation AI-powered learning platform that runs entirely in your browser. Built on the principle of **local-first computing**, it gives you the power of advanced AI tutoring without ever sending your data to the cloud.

- 🔒 **Privacy First** — All documents, embeddings, and AI inference run locally in your browser using WebGPU/WASM
- 📴 **Offline-Capable** — Works without internet; sync to cloud only when you choose
- 🎓 **Academic Focus** — Designed for students, researchers, and lifelong learners
- 🔄 **Optional Cloud Sync** — Link your Clerk account for cross-device sync, server RAG, and teacher features
- ⚡ **High Performance** — 384-dim embeddings via ONNX Runtime Web, instant retrieval via IndexedDB

---

## Features

### 🧠 AI Tutor (Socratic Mode)
- **Socratic questioning** — Guides you to answers instead of giving them
- **Multi-modal support** — Text, PDF, images, and code
- **Local LLM inference** — Runs Llama/Mistral via WebGPU or WASM in-browser
- **Context-aware** — Retrieves relevant chunks from your uploaded documents

### 📄 Document Intelligence
- **PDF parsing** — Client-side PDF.js with text extraction and OCR fallback
- **Smart chunking** — Semantic-aware chunking with configurable overlap
- **Local embeddings** — 384-dim MiniLM-L6-v2 via ONNX Runtime Web
- **Vector search** — Instant similarity search in IndexedDB (Dexie)

### 📚 Study Tools
- **Flashcards** — Spaced repetition (SM-2 algorithm) with AI generation
- **Quizzes** — Adaptive difficulty, multiple question types
- **Study Planner** — AI-generated schedules based on your goals
- **Knowledge Map** — Visual concept graph with mastery tracking

### 👤 Identity & Sync (Phase 3 ✨)
| Feature | Local-First | Cloud-Linked |
|---------|-------------|--------------|
| Offline access | ✅ | ✅ |
| Local RAG (384-dim) | ✅ | ✅ |
| Document upload & parsing | ✅ | ✅ |
| Flashcards & quizzes | ✅ | ✅ |
| Study planner | ✅ | ✅ |
| **Cross-device sync** | ❌ | ✅ |
| **Server RAG (Supabase)** | ❌ | ✅ |
| **Teacher features** | ❌ | ✅ |
| **Study rooms** | ❌ | ✅ |
| **Career guidance** | ❌ | ✅ |
| **Scholarships** | ❌ | ✅ |

- **Anonymous UUID** generated on first visit — no account needed
- **Optional Clerk authentication** — link anytime to enable cloud features
- **Bidirectional sync** — last-write-wins with conflict detection
- **Sync queue** — offline mutations replay on reconnect
- **Preferences** — auto-sync, Wi-Fi only, data export/clear

### 🔬 Research & Career (Cloud)
- **Paper search** — Semantic Scholar / arXiv integration
- **Career guidance** — Role matching, skill gap analysis
- **Scholarship finder** — Curated opportunities by profile
- **Study rooms** — Collaborative spaces with shared context

---

## Screenshots

### Homepage
![Homepage](docs/images/homepage.png)

### Dashboard (AI Academic Twin)
![Dashboard](docs/images/dashboard.png)

### Identity & Cloud Sync Settings
![Identity Settings](docs/images/identity-settings.png)

### More Screenshots

*Additional screenshots coming soon — contributions welcome!*

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript 5, React 19 |
| **Styling** | Tailwind CSS 4, Framer Motion |
| **Database (Local)** | IndexedDB via Dexie.js |
| **Database (Cloud)** | Supabase (PostgreSQL + pgvector) |
| **Auth** | Clerk (optional, opt-in) |
| **AI (Local)** | @huggingface/transformers, ONNX Runtime Web, WebLLM |
| **AI (Cloud)** | Google Gemini, Groq, OpenAI, Anthropic |
| **PDF** | PDF.js (client-side) |
| **State** | Zustand + TanStack Query |
| **UI** | Radix UI, Lucide Icons, Sonner |

---

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm (recommended) or npm/yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/auralearn.git
cd auralearn

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env.local

# Add your keys (optional for local-first mode)
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
# CLERK_SECRET_KEY=sk_...
# NEXT_PUBLIC_SUPABASE_URL=https://...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### Development

```bash
# Start dev server with Turbopack
pnpm dev

# Open http://localhost:3000
```

### Production Build

```bash
pnpm build
pnpm start
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | No* | Clerk public key for auth |
| `CLERK_SECRET_KEY` | No* | Clerk secret key for server |
| `NEXT_PUBLIC_SUPABASE_URL` | No* | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No* | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | No* | Supabase service role (server) |
| `GEMINI_API_KEY` | No | Google Gemini for cloud embeddings |
| `GROQ_API_KEY` | No | Groq for cloud LLM |

*Cloud features only — app works fully offline without these.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        AuraLearn Architecture                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │   Browser    │    │   Browser    │    │   Browser    │       │
│  │  (Client)    │    │  (Worker)    │    │  (Worker)    │       │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘       │
│         │                   │                   │                │
│         ▼                   ▼                   ▼                │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Local-First Layer                     │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │  IndexedDB  │ │  Dexie   │ │  ONNX    │ │ WebLLM / │   │    │
│  │  │  (Dexie)   │ │  ORM     │ │ Runtime  │ │Transformers│  │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
│         │                   │                   │                │
│         └───────────────────┼───────────────────┘                │
│                             ▼                                    │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Unified Ingestion                      │    │
│  │  PDF.js → Chunker → Embedder → Local Store (+ Cloud*)     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                             │                                    │
│         ┌───────────────────┼───────────────────┐                │
│         ▼                   ▼                   ▼                │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │   RAG Pipeline│    │  Study Tools │    │  Identity    │       │
│  │  (Retrieval)  │    │ (Flashcards, │    │  (Local +    │       │
│  │               │    │  Quizzes,    │    │  Cloud Sync) │       │
│  │               │    │  Planner)    │    │              │       │
│  └──────────────┘    └──────────────┘    └──────┬───────┘       │
│                                                  │                │
│         ┌────────────────────────────────────────┘                │
│         ▼                                                         │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Cloud Layer (Optional)                 │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │  Clerk   │ │ Supabase │ │ pgvector │ │  Server  │   │    │
│  │  │  Auth    │ │  (DB)    │ │  (384-dim)│ │  RAG/LLM │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

1. **Single Embedding Dimension (384)** — MiniLM-L6-v2 everywhere (local + server) via migration `006_unify_embedding_dimensions.sql`
2. **Unified Ingestion Pipeline** — `src/lib/ingestion/unified-ingestion.ts` handles File, URL, YouTube, Text identically
3. **Local-First Identity** — Anonymous UUID in IndexedDB; Clerk link is optional opt-in
4. **Sync Queue** — Offline mutations stored in `syncQueue` table, replayed on reconnect
5. **Dark-Academic Theme** — `bg-[#131314]` with glassmorphism, no pure white sidebars

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Clerk auth pages (login, register)
│   ├── (dashboard)/      # Main app (wrapped in IdentityProvider)
│   │   ├── dashboard/    # Overview + AI Twin
│   │   ├── tutor/        # AI Tutor chat
│   │   ├── documents/    # Upload, parse, manage
│   │   ├── flashcards/   # Spaced repetition
│   │   ├── quizzes/      # Adaptive quizzes
│   │   ├── study-plan/   # AI scheduler
│   │   ├── analytics/    # Mastery tracking
│   │   ├── settings/     # Profile, AI, Identity & Sync
│   │   └── layout.tsx    # DashboardShell + IdentityProvider
│   ├── (teacher)/        # Teacher features (cloud only)
│   └── api/              # Server routes (require auth)
├── components/
│   ├── auth/             # IdentityProvider, IdentitySettings
│   ├── dashboard/        # DashboardShell, widgets
│   ├── ui/               # Radix-based primitives
│   └── [feature]/        # Feature-specific components
├── hooks/
│   ├── use-identity.ts   # Local + cloud identity state
│   └── ...
├── lib/
│   ├── auth/
│   │   ├── local-identity.ts     # UUID gen, link/unlink
│   │   ├── cloud-sync.ts         # Push/pull, queue, conflict resolution
│   │   └── get-user.ts           # Clerk → Supabase bridge
│   ├── db/
│   │   ├── indexdb.ts            # Dexie schema (v8: localProfile, syncQueue)
│   │   └── supabase-client.ts    # Browser Supabase client
│   ├── ai/
│   │   ├── embeddings.ts         # Local MiniLM via ONNX/Transformers
│   │   ├── rag-pipeline.ts       # Retrieval + generation
│   │   ├── ingestion.ts          # Legacy → unified re-export
│   │   └── constants.ts          # EMBEDDING_DIM = 384
│   ├── ingestion/
│   │   ├── unified-ingestion.ts  # Single pipeline entry point
│   │   ├── parsers/              # pdf, html, youtube, text
│   │   ├── chunker.ts            # Shared chunking logic
│   │   ├── embedder.ts           # Dimension-validated embeddings
│   │   └── storage/              # local + cloud writers
│   └── utils/
├── store/
│   └── use-settings.ts   # Zustand: AI provider, education level
└── middleware.ts         # Clerk middleware (public dashboard routes)
```

---

## Roadmap

### ✅ Completed (Phases 1-3)
- [x] RAG dimension consistency (384-dim unified)
- [x] Unified client-side ingestion (PDF, URL, YouTube, Text)
- [x] Optional local-first identity with Clerk + Supabase sync
- [x] Dashboard with AI Academic Twin
- [x] Flashcards (SM-2), Quizzes, Study Planner

### 🔄 In Progress
- [ ] Mobile PWA with service worker
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Teacher: assignment creation & grading
- [ ] Study rooms: real-time collaboration

### 📅 Planned
- [ ] Plugin system for custom AI providers
- [ ] Obsidian/Notion import
- [ ] Audio narration (TTS) for flashcards
- [ ] GraphRAG for knowledge map
- [ ] Federated learning (opt-in, privacy-preserving)

---

## License

MIT License — see [LICENSE](LICENSE) for details.

Copyright © 2026 Jeshio Murmu

---

## Acknowledgments

- **Hugging Face Transformers.js** — In-browser ML
- **ONNX Runtime Web** — High-performance inference
- **WebLLM** — LLM in browser via WebGPU
- **PDF.js** — Client-side PDF parsing
- **Dexie.js** — IndexedDB made simple
- **Clerk** — Authentication (optional)
- **Supabase** — Backend (optional)
- **Vercel** — Deployment platform

---

<p align="center">
  Made with ❤️ for learners everywhere.<br>
  <strong>Star ⭐ this repo if AuraLearn helps you learn!</strong>
</p>