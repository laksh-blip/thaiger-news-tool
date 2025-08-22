# Thaiger News Tool

Internal Article Rewriting Assistant for The Thaiger.

## Features
- Paste a competitor article URL and rewrite it into Thaiger style
- Clean, focused UI with white/black/yellow palette
- Server-side scraping via Cheerio
- Rewriting via OpenAI Chat Completions
- Settings for temperature and target length
- Copy and export actions

## Getting Started

### Requirements
- Node.js 18+
- An OpenAI API key

### Setup
```bash
npm install
cp .env.local.example .env.local # then edit .env.local
npm run dev
```

Open http://localhost:3000

### Environment variables
Create `.env.local` in the project root with:
```
OPENAI_API_KEY=your_openai_key_here
```

## Notes
- Content scraping is best-effort and may require site-specific tuning.
- This app is for internal editorial use.
