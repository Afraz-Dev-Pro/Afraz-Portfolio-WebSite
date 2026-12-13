# Afraz Ahamed Portfolio — Handoff

## Current state

The active laptop visual is a 150-frame WebP sequence on a high-DPI 2D canvas for desktop and mobile. It maps frames 1–150 to 0%–60% scroll using GSAP ScrollTrigger with `scrub: 0.4`; the canvas uses cover scaling and progressively warms the browser cache while retaining a bounded set of decoded images. Hardware tags are visible from 15%–45%, and the canvas crossfades into the existing crisp AFRAZ.SYS display overlay from 55%–62%. The real-time Three.js scene is no longer imported by the application and the browser does not request the GLB files. The terminal, release log, runtime switcher, handshake card, and persistent CLI remain mounted in the display overlay for 60%–100%.

`public/frames/` contains the 150 WebP frames named `frame_0001.webp` through `frame_0150.webp` (about 16.7 MB total at the current asset set). The scroll canvas keeps the frame sequence on the active runtime path. `public/models/` still contains the six former GLB source assets, but the web app does not fetch them.

## Project paths

- `src/App.jsx` — 800vh scroll wrapper, sticky 100vh scene stage, and `HeroHUD` mount.
- `src/main.jsx`, `src/styles.css` — app entry and global styling.
- `src/context/ScrollContext.jsx` — shared progress, active act, and navigation helper.
- `src/data/portfolioData.js` — `PROFILE_CONFIG` (education, stack, social handles, email, and form key), five projects, terminal copy, component specs, and fallback telemetry.
- `src/components/HeroHUD.jsx` — idle-act HUD through 15% scroll, showing identity, education, location, core stack, social links, and quick-jump scroll actions.
- `src/components/canvas/ScrollFrameCanvas.jsx` — high-DPI canvas sequence, 150-frame preload, cover crop, ScrollTrigger scrubbing, 15%–45% hardware tags, and 55%–62% screen crossfade.
- `src/components/canvas/LaptopScene.jsx`, `ExplodedLaptop.jsx`, and `HardwareHotspots.jsx` — retained source files for the replaced real-time 3D scene; not imported by the active app.
- `src/components/canvas/MobileExplodedFallback.jsx` — retained source file for the replaced CSS laptop fallback; not imported by the active app.
- `src/utils/pbrTextures.js` — zero-dependency CanvasTexture generator for brushed metal, etched PCB, carbon weave, chip labels, roughness, bump, and emissive maps; the procedural rig disposes its maps on unmount.
- `src/components/canvas/HardwareHotspots.jsx` — hardware callout pins anchored to their named assembly objects, with hover pull-forward and specs.
- `src/components/screen/ScreenDisplay.jsx` — crisp fixed 2D overlay bezel, crossfading at 58–60%; mounts BootTerminal, GitReleaseLog, RuntimeSwitcher, HandshakeCard, and InteractivePrompt from 60%–100% with transitions.
- `src/components/screen/BootTerminal.jsx` — implemented for 60%–75% scroll; progressively reveals `terminalBootLines` with clickable `PROFILE_CONFIG.socials` links and exact color tokens.
- `src/components/screen/GitReleaseLog.jsx` — implemented for 75%–85% scroll; four compact, top-aligned release cards plus a Certificates panel, with GitHub/LeetCode/Codeforces telemetry. GitHub contributions total uses the public contribution graph API with fallback; profile details use GitHub REST and Codeforces refreshes with `user.info`.
- `src/components/screen/RuntimeSwitcher.jsx` — implemented for 85%–94% scroll; `android-runtime.service` phone-preview carousel (portrait-cropped CampusOS and Afraz Kolkata screenshots, Afraga dark manga grid & floating glass dock) and `web-deployments.service` live site preview for the Story-Drafting Platform. Runtime tab selection is controlled by `ScreenDisplay` and animates on change.
- `src/components/screen/HandshakeCard.jsx` — implemented for 94%–100% scroll; SSH/PGP-inspired handshake contact card (`ESTABLISHING SECURE CHANNEL WITH AFRAZ AHAMED... [VERIFIED]`), one-click copy controls with `[COPIED]` & `aria-live` feedback, and an accessible Web3Forms message form with email validation and a honeypot. The form remains disabled until `PROFILE_CONFIG.web3formsAccessKey` is replaced with the user's own free key.
- `src/components/screen/InteractivePrompt.jsx` — persistent command dock from 60%–100%, live input, status/history, and shortcut routing for `help`, `ls projects`, `git log`, `certs`, `stats`, `contact`, and `clear`.
- `scripts/inspect-glb.mjs` — inspects multiple GLBs for version, exact node/mesh/material names, transformed bounds, and compression/texture extensions.
- `tailwind.config.js` — Tailwind theme extension.

## Theme tokens

| Token | Value |
|---|---|
| `space` | `#000000` |
| `terminal` | `#000000` |
| `electric` | `#F97316` |
| `terminalGreen` | `#22C55E` |
| `ink` | `#E2E8F0` |
| Mono font | JetBrains Mono |
| Sans font | Inter |

Tailwind classes are `bg-space`, `bg-terminal`, `text-electric`, `text-terminalGreen`, `text-ink`, `font-mono`, and `font-sans`. The visual palette uses a pure black backdrop, orange and green text accents, a dark black laptop frame, silver details, gold hardware accents, and warm RGB keys. Reserve gold for laptop hardware.

## Links and project media

- `PROFILE_CONFIG.socials` contains the verified GitHub, LinkedIn, LeetCode, and Codeforces profile URLs.
- The Story-Drafting Platform links to its live site at `https://novalore.vercel.app/` and source repository; the Runtime Switcher shows the live site in a grayscale iframe.
- The previous portfolio is linked at `https://afrazportfolio.vercel.app/`.
- CampusOS and Afraz Kolkata use screenshots from their GitHub README assets; Afraga retains its coded fallback preview.
- The Cybersecurity & Linux Lab panel links directly to the provided Walmart, Mastercard, and Deloitte Forage certificate PDFs, plus the OverTheWire Bandit lab.
- GitHub total is the all-time contribution graph sum. It is labeled as contributions because GitHub's graph includes contribution activity beyond commits.

## Component contracts

- `ScrollProvider({ children })` wraps the app. `useScrollContext()` returns `{ scrollProgress, progress, activeAct, scrollToProgress }`. `scrollProgress` is a mutable 0–1 ref for frame-loop animation; `progress` is its React state mirror; `activeAct` is 1–7; `scrollToProgress(target)` accepts a normalized scroll target.
- `ScrollFrameCanvas()` takes no props; reads scroll progress and maps 0%–60% to frame 1–150. Its frame assets are loaded from `/frames/frame_####.webp`.
- `HeroHUD({ progress, profileConfig, scrollToProgress })` — visible for the 0%–15% hero act and fades from 11%–16%; defaults to `useScrollContext()` and `PROFILE_CONFIG`.
- `ScreenDisplay({ children, progress, activeAct })` — mounts `BootTerminal`, `GitReleaseLog`, `RuntimeSwitcher`, and `HandshakeCard` across 60%–100%, plus `InteractivePrompt` across the full screen sequence; optional children override the main content.
- `BootTerminal({ progress, profileConfig, showStaticPrompt = true })` — renders `58% <= progress < 75%` (progressive reveal `60%–73%`); pass `showStaticPrompt={false}` (or remove the static `afraz@AFRAZ.SYS:~$ _` line) when `InteractivePrompt` is mounted to avoid duplicate prompts.
- `GitReleaseLog({ progress, projects, telemetry, profileConfig })` — renders `75% <= progress < 85%`; defaults to `projects`, `telemetryFallback`, and `PROFILE_CONFIG`.
- `RuntimeSwitcher({ progress, projects, activeService, onServiceChange })` — renders `85% <= progress < 94%`; defaults to `projects`, supports optional screenshot URLs and React/Tailwind fallback mocks; controlled service selection can be changed by the CLI.
- `HandshakeCard({ progress, profileConfig })` — renders `94% <= progress <= 100%`; defaults to `useScrollContext().progress` and `PROFILE_CONFIG`. Handles placeholder `TODO:` email/Web3Forms keys gracefully without inventing values or submitting when unconfigured.
- `InteractivePrompt({ progress, scrollToProgress, onRuntimeServiceChange })` — renders 60%–100%; route callback accepts either runtime service tab name.
- CLI targets: `help` → terminal, `ls projects` → Android previews, `git log` → release graph, `certs` → cyber/Linux lab commit, `stats` → telemetry, `contact` → handshake form; `clear` clears history.
- `PROFILE_CONFIG` is the single source for social handles, email, and the free Web3Forms key. Replace TODO values there only.

## Scroll and rendering handoff

- Scroll progress is normalized over the 800vh document section. Act ranges are 0–15%, 15–45%, 45–60%, 60–75%, 75–85%, 85–94%, and 94–100%. The canvas sequence covers the first 60%, then yields to the fixed crisp HTML display overlay.
- The laptop scene is the full-viewport sticky background. The interactive screen must be a fixed, crisp HTML overlay aligned to the display during the 58–60% handoff; do not place interactive text in a transformed Drei `<Html>` plane.
- The CSS mobile scene is selected below 768px and follows the same scroll acts with pointer parallax and 2D exploded hardware; desktop keeps adaptive DPR.
- Build with `npm run build`.

## Free Vercel deployment checklist

1. Push the project to a GitHub repository.
2. Import that repository into Vercel on the free Hobby plan.
3. Use Vite settings: build command `npm run build`, output directory `dist`, with no server functions required.
4. Replace the `TODO:` email, social handles, and Web3Forms key in `src/data/portfolioData.js` before publishing.
5. Deploy and check the production URL at desktop and narrow mobile widths.
