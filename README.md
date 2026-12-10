# CodeSaga — Personal Coding Academy

**CodeSaga** is an anime-inspired personal learning academy built with React, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Pyodide (in-browser Python execution), and a sandboxed HTML/CSS/JavaScript live preview.

## Features

- **5 Anime-Themed Roadmaps** (open access to every module & subtopic):
  - **Complete Python** — *Shinobi Code Academy* (Naruto-inspired orange & black)
  - **Frontend Development** — *Grand Line WebVoyage* (One Piece-inspired blue & gold)
  - **Data Structures & Algorithms (Python)** — *Shadow Monarch Arena* (Solo Leveling-inspired purple & black)
  - **AI Engineering** — *Cyber Nexus Lab* (Futuristic cyan & violet)
  - **FastAPI Mastery** — *Thunder Breathing API Dojo* (Demon Slayer-inspired emerald & teal)
- **12-Section Teaching Methodology** per authored topic (simple 10-year-old explanation, real-life analogy, why we need it, technical depth, step-by-step mechanics, syntax breakdown, 3+ code examples, visual diagram, common mistakes, 3–5 interview Q&As, 5–10+ practice problems with hidden solutions, and quick revision cheat sheet).
- **Interactive Coding Playgrounds**:
  - **Python & DSA**: Real in-browser execution + automated test verification via **Pyodide (WebAssembly)**.
  - **HTML / CSS / JS**: Live sandboxed `<iframe>` preview with console capture and JS test runner.
  - **React & Deep Learning / RAG**: Runnable code blocks with local Vite / Google Colab instructions.
- **LocalStorage Progress Tracking**: Completed topics, solved problems, XP, developer ranks (*Academy Student* → *Legendary Architect*), daily streak, bookmarks, dark/light mode, and JSON export/import backup.

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the local development server**

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (typically `http://localhost:5173`).

3. **Build for production**

   ```bash
   npm run build
   npm run preview
   ```

## Adding or Validating Curriculum Content

- Curriculum structure lives in `src/data/curriculum/catalog.js`.
- Authored lesson JSON files live in `src/data/content/<roadmapId>/<moduleId>/<topicId>.json`.
- Validate all authored lessons against the 12-section schema:

  ```bash
  npm run validate-content
  ```

- Track authored vs. pending topics in [CONTENT_PROGRESS.md](CONTENT_PROGRESS.md) (regenerate via `node scripts/generate-content-progress.mjs`).
