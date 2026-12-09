# Afraz Ahamed Portfolio — Handoff

## Current state

Phases 1–10 are implemented. On desktop, the untouched laptop GLB is shown from 0%–10%; the Act I HUD and active-act indicator use the same boundary. The internal models load only when the scroll reaches 10%, then lift above and forward of the keyboard so the CPU and other components remain visible. The desktop Canvas starts at a lower DPR, uses adaptive performance scaling, a lower-resolution environment/contact shadow, and one-shot contact shadows to reduce startup and continuous GPU work. The terminal, release log, runtime switcher, handshake card, and persistent CLI are mounted in the fixed display overlay for 60%–100%. Under 768px, `LaptopScene` uses the CSS 2D parallax/exploded fallback instead of mounting WebGL.

`public/models/` contains six Draco/WebP assets (`laptop-opt.glb`, `gpu-opt.glb`, `motherboard-opt.glb`, `ram-opt.glb`, `ssd-opt.glb`, and `hdd-opt.glb`). The laptop GLB is preloaded at startup; internal assets are deferred until 10% scroll and decoded with the Draco 1.5.6 decoder. The untouched laptop GLB remains visible for the full 0%–10% idle act. The fitted/split assembly drives the existing explosion and screen fly-in transforms, with a raised silver CPU cap and internal parts lifted above the keyboard and toward the camera. Both Duo display surfaces render black in the animated assembly. Missing assets select the detailed procedural fallback. Inspect bounds, node names, and materials with `node scripts/inspect-glb.mjs public/models/*.glb`.

## Project paths

- `src/App.jsx` — 800vh scroll wrapper, sticky 100vh scene stage, and `HeroHUD` mount.
- `src/main.jsx`, `src/styles.css` — app entry and global styling.
- `src/context/ScrollContext.jsx` — shared progress, active act, and navigation helper.
- `src/data/portfolioData.js` — `PROFILE_CONFIG` (education, stack, social handles, email, and form key), five projects, terminal copy, component specs, and fallback telemetry.
- `src/components/HeroHUD.jsx` — minimal idle-act HUD (0%–10% scroll) showing identity, education, location, core stack, social links, and quick-jump scroll actions.
- `src/components/canvas/LaptopScene.jsx` — mobile breakpoint switch between WebGL and CSS fallback; desktop Canvas uses ACES filmic tone mapping, `PerformanceMonitor`-driven DPR, Drei `AdaptiveDpr`, softbox environment reflections, contact shadows, rim lights, fog, and Suspense fallbacks.
- `src/components/canvas/MobileExplodedFallback.jsx` — lightweight pointer-parallax laptop illustration and scroll-driven 2D hardware dispersion for viewports narrower than 768px.
- `src/components/canvas/ExplodedLaptop.jsx` — original laptop GLB, scroll-deferred internal GLBs (with Draco decoding), material-driven RGB keyboard wave, semantic transform groups, and detailed procedural fallback; pointer parallax and ScrollTrigger animation. Uses 0%–10% hero, 10%–45% exploded, and 45%–60% display fly-in timing.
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
- `LaptopScene()` takes no props; selects the mobile CSS fallback below 768px, otherwise mounts the full-screen Canvas with `AdaptiveDpr pixelated`.
- `MobileExplodedFallback({ progress })` — mobile only; follows scroll progress for hero, exploded hardware, and display fly-in poses and adds pointer parallax.
- `ExplodedLaptop()` takes no props; reads normalized `scrollProgress` from context. The optional GLB loader expects the node names listed above.
- `HardwareHotspots()` takes no props; reads `progress` and `hardwareNodes` from shared data.
- `HeroHUD({ progress, profileConfig, scrollToProgress })` — rendered in `App.jsx` during the 0%–10% hero act and fades from 6%–10%; defaults to `useScrollContext()` and `PROFILE_CONFIG`.
- `ScreenDisplay({ children, progress, activeAct })` — mounts `BootTerminal`, `GitReleaseLog`, `RuntimeSwitcher`, and `HandshakeCard` across 60%–100%, plus `InteractivePrompt` across the full screen sequence; optional children override the main content.
- `BootTerminal({ progress, profileConfig, showStaticPrompt = true })` — renders `58% <= progress < 75%` (progressive reveal `60%–73%`); pass `showStaticPrompt={false}` (or remove the static `afraz@AFRAZ.SYS:~$ _` line) when `InteractivePrompt` is mounted to avoid duplicate prompts.
- `GitReleaseLog({ progress, projects, telemetry, profileConfig })` — renders `75% <= progress < 85%`; defaults to `projects`, `telemetryFallback`, and `PROFILE_CONFIG`.
- `RuntimeSwitcher({ progress, projects, activeService, onServiceChange })` — renders `85% <= progress < 94%`; defaults to `projects`, supports optional screenshot URLs and React/Tailwind fallback mocks; controlled service selection can be changed by the CLI.
- `HandshakeCard({ progress, profileConfig })` — renders `94% <= progress <= 100%`; defaults to `useScrollContext().progress` and `PROFILE_CONFIG`. Handles placeholder `TODO:` email/Web3Forms keys gracefully without inventing values or submitting when unconfigured.
- `InteractivePrompt({ progress, scrollToProgress, onRuntimeServiceChange })` — renders 60%–100%; route callback accepts either runtime service tab name.
- CLI targets: `help` → terminal, `ls projects` → Android previews, `git log` → release graph, `certs` → cyber/Linux lab commit, `stats` → telemetry, `contact` → handshake form; `clear` clears history.
- `PROFILE_CONFIG` is the single source for social handles, email, and the free Web3Forms key. Replace TODO values there only.

## Scroll and rendering handoff

- Scroll progress is normalized over the 800vh document section. Act ranges are 0–10%, 10–45%, 45–60%, 60–75%, 75–85%, 85–94%, and 94–100%.
- The laptop scene is the full-viewport sticky background. The interactive screen must be a fixed, crisp HTML overlay aligned to the display during the 58–60% handoff; do not place interactive text in a transformed Drei `<Html>` plane.
- The CSS mobile scene is selected below 768px and follows the same scroll acts with pointer parallax and 2D exploded hardware; desktop keeps adaptive DPR.
- Build with `npm run build`.

## Free Vercel deployment checklist

1. Push the project to a GitHub repository.
2. Import that repository into Vercel on the free Hobby plan.
3. Use Vite settings: build command `npm run build`, output directory `dist`, with no server functions required.
4. Replace the `TODO:` email, social handles, and Web3Forms key in `src/data/portfolioData.js` before publishing.
5. Deploy and check the production URL at desktop and narrow mobile widths.
