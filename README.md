# 🖥️ NicolasOS — Interactive Ubuntu Portfolio

An interactive, responsive, Ubuntu-inspired desktop environment portfolio web application built with **React**, **Vite**, and **Vanilla CSS**. 

Live Demo: [nick-t.net](https://nick-t.net)

---

## ✨ Features

- **💻 Interactive Desktop & Window Manager**:
  - Full window control (drag, resize, minimize, maximize, close, z-index layering).
  - Responsive Side Dock and top-bar **Activities Overlay** for quick app searching and navigation.
  - Dynamic wallpapers (Particles JS background, DevOps Theme, Solid mode).

- **🎮 Embedded Games App**:
  - A windowed "Games Folder" containing playable H5 / HTML5 browser games (*Bloxd.io*, *Minecraft Classic*, *Paper.io 2*, *Drift Hunters 2*).

- **🎵 Integrated Spotify Music Player**:
  - Embedded Spotify player to listen to curated music directly within a desktop window while browsing.

- **🐍 Interactive Python IDE**:
  - A mini Python environment to run and test Python code snippets directly in the browser.

- **⚡ Interactive Terminal Shell**:
  - Custom terminal supporting shell commands (`help`, `neofetch`, `skills`, `projects`, `contact`, `python`, `hire`, `hack`, `clear`, etc.).

- **🤖 NicolAIs Bot (Serverless RAG AI Assistant)**:
  - Interactive floating cyber-penguin assistant and full OS window sharing synchronized chat state (`AiChatContext`).
  - Powered by **Cloudflare Workers AI** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) via **Cloudflare Pages Functions** (`/api/chat`).
  - **Build-Time RAG Indexer (`scripts/build-rag.mjs`)**: Automatically indexes portfolio resume/skills data alongside public GitHub repository metadata & READMEs into `rag-data.json`.
  - **OWASP LLM Top 10 Guardrails**: Prompt-injection context delimiters (`LLM01`), safe React linkification without `dangerouslySetInnerHTML` (`LLM05`), zero tool/command execution (`LLM06`), and edge Origin + rate/token limits (`LLM10`).

- **📊 System Diagnostics App**:
  - Real-time telemetry dashboard visualizing tech stack proficiency across Cloud, DevOps, Containers, CI/CD, and Infrastructure as Code.

- **🌐 Internationalization (i18n)**:
  - Seamless toggle between **English** and **Portuguese (PT-BR)** with full locale translation coverage across all apps and system dialogues.

- **📱 Responsive & Mobile Optimized**:
  - Tailored mobile layout with dedicated mobile side menus, touch-friendly interactions, and adaptive window dimensions.

- **🕹️ Easter Eggs**:
  - Secret Konami Code (`↑ ↑ ↓ ↓ ← → ← → B A`) Matrix achievement mode and terminal secrets!

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite
- **AI & Serverless Backend**: Cloudflare Pages Functions, Cloudflare Workers AI (`Llama 3.3 70B`), Build-Time RAG (`scripts/build-rag.mjs`)
- **Security**: OWASP LLM Top 10 Guardrails, Edge Origin & Rate Limiting, Safe React Linkification
- **Styling**: Modern Vanilla CSS, Glassmorphism, CSS Grid & Flexbox
- **Icons**: Lucide React, Custom SVG Icons
- **Deployment**: Cloudflare Pages (Static Frontend + Edge Functions)

---

## 🚀 Local Development

1. **Clone the repository**:
   ```bash
   git clone https://github.com/nicolasnkGH/Portfolio.git
   cd Portfolio
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

---

## 📄 License

MIT © [Nicolas Teixeira](https://github.com/nicolasnkGH)
