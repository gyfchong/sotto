# Sotto

A minimal, always-on-top voice HUD for meetings. Type what you want to say, AI corrects it, and it speaks it aloud.

## Features

- Floating HUD that stays above other windows
- AI grammar/spelling correction via local Ollama
- Quick phrases for common responses
- Learns your corrections over time
- Settings in a separate window

## Requirements

- [Node.js](https://nodejs.org) 18+
- [pnpm](https://pnpm.io) — `npm install -g pnpm`
- [Ollama](https://ollama.com) with `llama3.2:1b` — `ollama pull llama3.2:1b`

## Development

```bash
pnpm install
pnpm dev
```

This starts the Vite dev server and Electron together, with hot reload. Ollama is started automatically if not already running.

## Build

```bash
pnpm build   # builds the Vite bundle
pnpm start   # builds and launches the Electron app
```

## Usage

- **Enter** — speak the typed text (with AI correction)
- **Cmd+Enter** — save typed text as a quick phrase
- Click a message in history to speak it again
- Click the bookmark icon on a message to save it as a quick phrase
- Click the gear icon to open settings
