# AGENT.md — FocusFlow Autonomous Engineering & QA Specification

## 1. Mission & Product Vision
You are building and upgrading **FocusFlow** (`https://focus-flow-two-psi.vercel.app/`), an intentional, distraction-free deep work workspace modeled visually and functionally after `pomodorotimer.online`.
- **Core Cadence:** 50-minute Deep Focus Sessions + 10-minute Guided Active Recovery Breaks (inspired by Dr. Justin Sung's 50/10 Study With Me protocol).
- **Audio & Break Experience:** Integrated 50-minute focus soundscapes (Brain.fm-style binaural/focus music & ambient mixer) paired with interactive 10-minute guided break prompts (eye rest, hydration, posture reset, NSDR/breathing, zero-screen recovery).
- **Architecture:** Monorepo with React 19 + Vite frontend (`client/`) and Node/Express API (`server/`), deployed cleanly on Vercel.

---

## 2. Strict Execution Phases (Order of Operations)
You MUST execute work strictly in this order. Do NOT mix backend logic into Phase 1.

### Phase 1: Frontend UI/UX Parity (`pomodorotimer.online` Standard)
Build the complete visual layer first using mock/local state so the UI is 100% responsive, polished, and verified before wiring complex backend logic:
1. **Visual Aesthetic & Layout:**
   - Full-viewport minimalist canvas with high-contrast, legible typography (tabular-nums for countdown digits so numbers never jitter).
   - Glassmorphic/translucent control surfaces that adapt automatically to light/dark wallpapers.
   - Top header: Brand mark (`FocusFlow`), active task pill, Stats/Analytics trigger, Wallpaper/Theme selector, and Zen Mode toggle.
   - Center stage: Mode switcher tabs (`Focus 50m`, `Guided Break 10m`, `Long Break 20m`), large circular or clean digital countdown (`50:00`), primary `START / PAUSE` pill button, quick reset, and `+5m` adjustment.
   - Bottom/Dock Audio Bar: Compact persistent audio controller for 50-minute Focus Music & Ambient Soundscapes.
2. **Guided Break UI Drawer/Modal:**
   - Dedicated active-break card that automatically surfaces when a 50-minute block ends, displaying step-by-step recovery activities (e.g., *20-20-20 Eye Reset, Physical Stretch, Hydration Check, Mind Offload — No Social Media*).
3. **Interactive Modals:**
   - Settings modal (custom durations, auto-start breaks, notification chimes).
   - Wallpaper gallery modal (curated calm nature/minimalist/dark workspaces + custom URL/upload).
   - Focus Analytics modal (`Today`, `7 Days`, `30 Days` bar charts + daily streak counter).

### Phase 2: Backend & Core Engine Logic
Once Phase 1 UI builds cleanly and passes visual verification, implement real state engines and API endpoints:
1. **Drift-Free Precision Timer Engine:**
   - Never rely solely on `setInterval` ticks (which drift in background tabs). Calculate remaining time using `targetEndTime - Date.now()` synced with `requestAnimationFrame` / Web Worker + Document Picture-in-Picture (`documentPictureInPicture`) floating mini-timer support.
2. **50-Minute Focus Audio & Soundscape Engine:**
   - Implement a seamless, gapless Web Audio API / HTML5 Audio engine supporting 50-minute continuous focus tracks (deep focus electronic/binaural, brown noise, soft rain, lo-fi) with independent volume sliders, fade-in/fade-out transitions on timer start/pause, and automatic ducking/chime when transitioning into Guided Break.
   - Include a YouTube/External Stream fallback embed option if external audio URLs are configured.
3. **Guided Break Activity Engine:**
   - Create structured 10-minute Guided Break routines (e.g., *Routine A: Physical & Eye Reset*, *Routine B: Breathwork & Mental Defrag*, *Routine C: Movement & Hydration*).
   - Break the 10 minutes into timed micro-steps (e.g., `0:00–2:00 Hydrate & Stand`, `2:00–6:00 Distance Gaze & Neck Mobility`, `6:00–10:00 Quiet Breathing — Screen Off`) with optional soft voice/chime cues and a completion checklist.
4. **Persistence & API (`server/` + `localStorage` fallback):**
   - Persist completed 50-minute sessions, active tasks, daily streaks, and custom settings reliably in `localStorage` with clean REST endpoints (`/api/wallpapers`, `/api/sessions`, `/api/health`) ready for Vercel serverless functions.

---

## 3. Code Quality & Anti-Laziness Rules (STRICT)
- **NO Placeholder Comments:** You are strictly forbidden from writing comments like `// TODO`, `// rest of code here`, `// logic goes here`, `// code works fine`, or `// implement later`. Every file you touch must contain 100% complete, production-ready, executable code.
- **NO Unnecessary Comments:** Do not narrate obvious code or leave self-congratulatory comments. Keep code clean and self-documenting.
- **Preservation Rule:** Do NOT break existing Vercel build configs (`vercel.json`), keyboard shortcuts (`Space` to start/pause, `R` to reset, `Z` for Zen mode), or existing Express wallpaper API routes.
- **Error Handling:** All audio playback calls (`audio.play()`) must handle browser autoplay Promise rejections gracefully with clear UI states.

---

## 4. Multi-Agent Verification & QA Protocol (Mandatory Before Finishing)
You must operate as two distinct roles before declaring any task complete:

### Role A: Implementation Engineer
Writes clean, modular React 19 / Vite / Express code following Phases 1 and 2.

### Role B: Strict SQA & Code Verification Agent
After every major change, you MUST switch to the **Verification Agent** role and run a mandatory audit. Do NOT simply claim "the code looks good"—prove it by executing commands and inspecting outputs:
1. **Static & Dependency Audit:**
   - Verify all imports resolve to real files and installed packages in `package.json`.
   - Confirm zero unused variables, zero missing React hook dependencies, and zero hardcoded localhost URLs that will fail on Vercel.
2. **Build & Bundle Verification:**
   - Run `npm run build` (and client/server build scripts) in the terminal. If ANY warning or error appears, fix it immediately and re-run until exit code is `0`.
3. **Runtime & Functional Checklist:**
   - Start the dev/preview server and verify:
     - [ ] Timer counts down accurately from `50:00` without layout shift.
     - [ ] Switching to `Guided Break` loads the `10:00` countdown and renders active break steps.
     - [ ] Audio player starts, pauses, loops/plays for 50 minutes without crashing, and handles missing audio files gracefully.
     - [ ] Zen mode hides clutter cleanly and restores on `Esc` or toggle.
     - [ ] Vercel production build succeeds with zero errors.
4. **Verification Report Format:**
   End your response ONLY with concrete evidence:
   - Exact files modified/created.
   - Exact terminal output of `npm run build` (Exit Code 0).
   - Edge cases tested and verified.
