# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An always-on-top Electron HUD for meetings. You type, a local Ollama model fixes typos and grammar, and the browser's `speechSynthesis` speaks the result aloud. It exists so someone can "speak" in a call by typing.

## Commands

```bash
pnpm dev     # starts Ollama if not running, then Vite (:5173) + Electron together, with hot reload
pnpm build   # vite build -> dist/
pnpm start   # vite build && electron .   (production-mode run, no dev server)
```

There is no lint, format, or test script, and no test framework installed.

Requires Ollama with `llama3.2:1b` pulled (`ollama pull llama3.2:1b`). `pnpm dev` runs `(ollama serve &)` for you; `pnpm start` does not.

## Architecture

Plain JavaScript and JSX — **no TypeScript**, no router, no state library, no CSS framework. Electron main process is CommonJS (`electron/main.js`); everything under `src/` is ESM. Don't mix them.

### Two windows, one bundle, hash routing

`electron/main.js` creates both windows from the same built bundle, distinguished only by URL hash: `#/` for the HUD, `#/settings` for settings. `src/main.jsx` reads `window.location.hash` once at startup and mounts either `App` or `SettingsWindow`. There is no router, and the hash is read exactly once — navigation between the two is done by opening/closing windows over IPC, not by changing routes.

`getAppURL()` switches between `VITE_DEV_SERVER_URL` and `file://.../dist/index.html`, which is why `vite.config.js` sets `base: './'` — absolute asset paths would break the `file://` load.

Both windows are frameless, transparent, non-resizable, and use macOS `vibrancy: 'under-window'`. The HUD is positioned bottom-center of the primary display; settings is positioned relative to the HUD's current bounds.

### IPC surface

`electron/preload.js` exposes exactly one object, `window.sotto`, under `contextIsolation: true` with `nodeIntegration: false`. It has `resize`, `quit`, `openSettings`, `closeSettings`, and `onSettingsChanged`. Any new main-process capability must be added in both `preload.js` and `main.js` — the renderer has no other path to Node.

The HUD resizes itself by calling `window.sotto.resize(w, h)`; `WINDOW_WIDTH`/`WINDOW_HEIGHT`/`COLLAPSED_HEIGHT` in `main.js` are the reference sizes.

Settings changes propagate by a deliberately blunt mechanism: closing the settings window fires `settings-changed` at the HUD, which re-reads localStorage. The two windows are separate renderers and share no state — they only share the same localStorage origin, so writes are not visible until that reload event.

### Hooks — `src/hooks/`

`useCorrection.js` — talks to Ollama at `http://localhost:11434` (`OLLAMA_BASE`, `MODEL` are module constants). It probes `/api/tags` on mount with a 2 s timeout to set `ollamaAvailable`, and `/api/chat` with a 10 s timeout and `temperature: 0` to correct. **Every failure path returns the original text unchanged** — a down Ollama degrades to no correction rather than an error.

The prompt is few-shot: a fixed system message, five hardcoded example pairs, then up to 10 learned pairs appended from the user's own history. That history is the "learns your corrections over time" feature — `saveToHistory` records `{original, corrected}` in `localStorage` under `sotto-correction-history`, capped at `MAX_HISTORY` (20), skipping no-op corrections and duplicate originals. Adding examples grows the prompt on every request, so keep the caps in mind.

`useSpeech.js` — wraps `speechSynthesis` with a manual FIFO queue (`queueRef` + `activeRef`), because the Web Speech API will happily overlap utterances otherwise. `onend` and `onerror` both advance the queue, so a failed utterance can't stall it.

`useSettings.js` / `usePhrases.js` — localStorage-backed state. Settings use `sotto:` prefixed keys (`selectedVoiceURI`, `rate`, `pitch`, `correctionEnabled`); phrases live at `sotto:phrases`. Note the correction history key is `sotto-correction-history` — a hyphen, not the `sotto:` prefix. Both modules wrap every read and write in try/catch and fall back to defaults.

## Conventions

- Semicolons, single quotes, 2-space indent. Match the surrounding file.
- Hooks are `use*.js` in `src/hooks/`, components are PascalCase `.jsx` in `src/components/`.
- Persisted state lives in localStorage only — there is no file-based store or Electron `userData` usage. Anything that must survive a rebuild goes through the existing hooks.
