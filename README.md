# RSVP Reader

A Next.js web application for Rapid Serial Visual Presentation (RSVP) reading with AI-powered summaries.

## Features

- **RSVP Reader** - Display words one at a time with adjustable speed (100-1000 WPM)
- **ORP Highlighting** - Optimal Recognition Point highlighting for faster comprehension
- **File Upload** - Support for TXT, PDF, DOCX, EPUB, and HTML files
- **AI Summary** - Generate summaries with main ideas, key points, and quotations using OpenAI
- **Reading History** - Browser localStorage persistence to resume reading
- **Dark Mode** - Automatic theme detection with manual toggle
- **Keyboard Shortcuts** - Full keyboard control for hands-free reading

## Getting Started

### Prerequisites

- Node.js 18+
- OpenAI API key (for AI summaries)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment file and add your OpenAI API key:
   ```bash
   cp .env.example .env.local
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause |
| ← / → | Previous/Next word |
| ↑ / ↓ | Increase/Decrease speed |
| R | Restart |
| +/- | Increase/Decrease font size |

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + shadcn/ui
- **AI:** OpenAI API (GPT-4 Turbo)
- **State:** Zustand
- **File Parsing:** pdf-parse, mammoth, epubjs

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with navigation
│   ├── page.tsx            # Main reader page
│   ├── history/page.tsx    # Reading history page
│   └── api/
│       ├── parse/route.ts  # PDF parsing API
│       └── summarize/route.ts # AI summary API
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── upload/             # File uploader
│   ├── reader/             # RSVP reader components
│   └── summary/            # AI summary panel
├── hooks/                  # Custom React hooks
├── lib/
│   ├── parsers/            # File parsing utilities
│   └── utils.ts            # Helper utilities
└── stores/                 # Zustand state management
```

## Deployment

Deploy to Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/rsvp-reader)

Remember to add your `OPENAI_API_KEY` environment variable in your Vercel project settings.
