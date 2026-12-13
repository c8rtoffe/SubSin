<img src="public/subsin-banner.jpg" alt="SubSin" width="100%" />

# SubSin

Translate English `.srt` subtitles into natural spoken Sinhala via OpenRouter—100% locked timestamps, real-time batch streaming, and an Apple-inspired Dark UI.

[Quick Start](#quick-start) · [Features](#features) · [AI Translation](#ai-translation) · [Limits](#safeguards--limits) · [Details](#technical-details) · [License](#license)

---

## Quick Start

> **Requires:** **Node.js 20+** and an [OpenRouter API key](https://openrouter.ai/keys).

### Local Setup
1. Clone this repository and install dependencies:
   ```bash
   git clone https://github.com/c8rtoffe/SubSin.git
   cd SubSin
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your environment variables:
   ```env
   OPENROUTER_API_KEY=your_openrouter_api_key
   OPENROUTER_MODEL=deepseek/deepseek-v4.1-flash
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000), upload an `.srt` file, and download the translated `.si.srt` file.

### Deploy on Cloudflare (Free)
1. Push your repository to GitHub.
2. Open **Cloudflare Dashboard → Workers & Pages → Create** and connect this GitHub repo.
3. Add `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, and `NEXT_PUBLIC_SITE_URL` under **Environment Variables / Secrets**.
4. Deploy (use your `*.pages.dev` / `*.workers.dev` URL or custom domain as `NEXT_PUBLIC_SITE_URL`).

---

## Features

- **Natural Spoken Sinhala AI** — Context-aware subtitle translation via OpenRouter (`deepseek/deepseek-v4.1-flash`) instead of stiff word-for-word output.
- **100% Locked Timestamps** — Preserves every original cue timestamp (`HH:MM:SS,mmm --> HH:MM:SS,mmm`) and multi-line cue formatting.
- **Real-Time Batch Streaming** — Streams NDJSON progress updates (`parsed` → `batch %` → `done`) and downloads UTF-8 `.si.srt` directly to your device.
- **Lead-In Sinhala Watermark** — Inserts a starting credit cue when the opening dialogue has safe lead-in space (`>= 2s`) without overlapping audio.
- **Apple-Inspired Dark UI** — Solid opaque `#1C1C1E` cards, interactive Sinhala/English `MatrixRain` canvas, and a desktop `CustomCursor`.
- **SEO & Security Ready** — Server-rendered routes (`/` and `/about`), dynamic `robots.txt` & `sitemap.xml`, and hardened HTTP security headers.

---

## AI Translation

1. Get an API key from [openrouter.ai/keys](https://openrouter.ai/keys).
2. Set `OPENROUTER_API_KEY` in `.env.local` (for local development) or in your Cloudflare environment variables/secrets.
3. Uploaded subtitles are parsed into **40-cue batches** so the model keeps conversational context, then streamed back with live percentage progress.

---

## Safeguards & Limits

| Setting | Value | Description |
| :--- | :--- | :--- |
| Max File Size | `1 MB` (`1,000,000` bytes) | Enforced on both client and server |
| Max Subtitle Cues | `3,000` cues | Returns HTTP `413` if exceeded |
| Batch Size | `40` cues / request | Balances speed and dialogue context |
| Output Format | UTF-8 `.si.srt` | Compatible with VLC, MX Player, PotPlayer, IINA |
| Streaming Timeout | `60s` (`maxDuration = 60`) | Route execution limit (platform-dependent) |

---

## Technical Details

<details>
<summary>Configuration & Environment Variables</summary>

| Variable | Default | Description |
| :--- | :--- | :--- |
| `OPENROUTER_API_KEY` | *(required)* | OpenRouter API key used by `/api/translate` |
| `OPENROUTER_MODEL` | `deepseek/deepseek-v4.1-flash` | OpenRouter model ID for translation |
| `NEXT_PUBLIC_SITE_URL` | `https://subsin.pages.dev` | Base URL for canonical links, `robots.txt`, and `sitemap.xml` |

</details>

<details>
<summary>Project Structure</summary>

```text
SubSin/
├── app/
│   ├── about/page.tsx         # About Us page (SSR)
│   ├── api/translate/route.ts # Streaming NDJSON translation endpoint
│   ├── globals.css            # Dark theme tokens, buttons & custom cursor CSS
│   ├── icon.svg               # App icon
│   ├── layout.tsx             # Root layout, fonts, metadata & CustomCursor
│   ├── page.tsx               # Home page (SSR)
│   ├── robots.ts              # Robots rules (/robots.txt)
│   └── sitemap.ts             # Static sitemap (/sitemap.xml)
├── components/
│   ├── CustomCursor.tsx       # Desktop circular cursor with hover/press states
│   ├── HomeTranslator.tsx     # Interactive .srt dropzone, progress & FAQ
│   ├── HowItWorksPreview.tsx  # Animated step preview
│   ├── LiquidGlass.tsx        # Solid opaque card wrapper (desktop & mobile)
│   └── MatrixRain.tsx         # Interactive Sinhala/English Matrix canvas
├── lib/
│   └── srt.ts                 # SRT parser, batch chunker & UTF-8 builder
├── public/
│   └── subsin-banner.jpg      # README hero banner
├── .env.example               # Environment variable template
├── LICENSE                    # MIT License
├── next.config.ts             # Next.js config & security headers
└── package.json               # Project dependencies & scripts
```

</details>

<details>
<summary>Verification Commands</summary>

```bash
npx tsc --noEmit
npm run lint
npm run build
```

</details>

---

## License

Released under the [MIT License](LICENSE).
