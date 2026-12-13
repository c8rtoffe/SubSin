![SubSin](./public/subsin-banner.jpg)

# SubSin

**AI-Powered English-to-Sinhala `.srt` Subtitle Translator**

Fast, natural spoken Sinhala subtitle translation with 100% locked timestamps, real-time batch streaming, and an Apple-inspired Dark UI.

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Deployed on Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel)](https://subsin.vercel.app)

---

## Features

- **Natural Spoken Sinhala AI** — Context-aware subtitle translation via OpenRouter (`deepseek/deepseek-v4.1-flash`) instead of stiff word-for-word output.
- **100% Locked Timestamps** — Preserves every original cue index, timestamp (`HH:MM:SS,mmm --> HH:MM:SS,mmm`), and multi-line cue formatting.
- **Real-Time Streaming Progress** — Streams NDJSON batch updates (`parsed` → `batch %` → `done`) with automatic `.si.srt` UTF-8 download.
- **Lead-In Sinhala Watermark** — Safely inserts a starting credit cue when the opening dialogue has lead-in space (`>= 2s`), without overlapping movie audio.
- **Apple Dark UI & Matrix Rain** — Solid opaque `#1C1C1E` cards (`LiquidGlassCard`) over an interactive Sinhala/English Matrix rain canvas (`MatrixRain`).
- **SEO & Core Web Vitals Ready** — Server-side rendered routes (`/` and `/about`), dynamic `robots.txt` & `sitemap.xml`, canonical metadata, and `lazyOnload` third-party scripts.
- **Built-in Safeguards** — Client & server `1 MB` file size limit, `3,000` cue cap, `25s` per-batch upstream timeout, client-abort cancellation, and HTTP security headers.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router + Turbopack) |
| **Language** | TypeScript 5 & React 19 |
| **Styling** | Tailwind CSS v4 & `glisse` Liquid Glass |
| **Animation** | `motion` (springs & reduced-motion support) |
| **AI Provider** | OpenRouter Chat Completions API |
| **Hosting** | Vercel (Serverless streaming, `maxDuration = 60`) |

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/c8rtoffe/SubSin.git
cd SubSin
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your OpenRouter API key:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=deepseek/deepseek-v4.1-flash
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```text
├── app/
│   ├── about/page.tsx         # About Us page (SSR)
│   ├── api/translate/route.ts # Streaming NDJSON translation endpoint
│   ├── globals.css            # Dark theme tokens & Apple utility classes
│   ├── layout.tsx             # Root layout, fonts, metadata & scripts
│   ├── page.tsx               # Home page (SSR)
│   ├── robots.ts              # Robots rules (/robots.txt)
│   └── sitemap.ts             # Static sitemap (/sitemap.xml)
├── components/
│   ├── HomeTranslator.tsx     # Interactive .srt dropzone, progress & FAQ
│   ├── HowItWorksPreview.tsx  # Animated Apple Watch Ring Stepper
│   ├── LiquidGlass.tsx        # Solid opaque card wrapper (desktop & mobile)
│   └── MatrixRain.tsx         # Interactive Sinhala/English Matrix canvas
├── lib/
│   └── srt.ts                 # SRT parser, batch chunker & UTF-8 builder
└── public/
    └── sw.js                  # Service worker
```

---

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Deploy on Vercel

1. Push your repository to GitHub.
2. Import the project in **Vercel → Add New → Project**.
3. Add `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` under **Environment Variables**.
4. Click **Deploy**.
