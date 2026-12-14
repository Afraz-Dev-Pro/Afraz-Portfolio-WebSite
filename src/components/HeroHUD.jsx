import { ArrowUpRight, ChevronDown, Cpu, Shield, Terminal } from 'lucide-react';
import { PROFILE_CONFIG } from '../data/portfolioData.js';
import { useScrollContext } from '../context/ScrollContext.jsx';

const SOCIAL_LINKS = [
  { key: 'github', label: 'GitHub' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'leetcode', label: 'LeetCode' },
  { key: 'codeforces', label: 'Codeforces' },
];

/**
 * Minimal Hero HUD visible during the 0%–15% idle act before hardware explosion.
 */
export default function HeroHUD({
  progress: progressProp,
  profileConfig = PROFILE_CONFIG,
  scrollToProgress: scrollToProgressProp,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const scrollToProgress = scrollToProgressProp ?? context.scrollToProgress;

  if (progress >= 0.16) return null;

  const opacity = progress <= 0.11 ? 1 : Math.max(0, 1 - (progress - 0.11) / 0.05);
  const stack = profileConfig.coreStack ?? [];
  const socials = profileConfig.socials ?? {};

  return (
    <div
      aria-label="Hero overview"
      className="pointer-events-none absolute inset-x-0 top-14 bottom-12 z-10 flex flex-col justify-between bg-transparent px-5 py-3 sm:px-8 sm:py-5"
      style={{ opacity }}
    >
      {/* Top-left identity block */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="pointer-events-auto max-w-md rounded-xl border border-zinc-400/20 bg-slate-950/65 p-4 backdrop-blur-md sm:p-5">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-terminalGreen">
            <span className="inline-block h-2 w-2 rounded-full bg-terminalGreen shadow-[0_0_10px_#22C55E]" />
            SYSTEMS ONLINE // IDLE ACT
          </div>

          <h1 className="mt-2 font-sans text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {profileConfig.name}
          </h1>

          <p className="mt-1 font-mono text-xs text-electric">
            Developer · Cybersecurity · Android &amp; Web Systems
          </p>

          <div className="mt-3 space-y-1 border-t border-zinc-400/15 pt-3 font-mono text-[11px] leading-relaxed text-muted">
            <div className="flex items-start gap-2">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" />
              <span>{profileConfig.education}</span>
            </div>
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-terminalGreen" />
              <span>{profileConfig.location}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToProgress(0.98)}
              className="inline-flex items-center gap-1.5 rounded-md border border-electric/50 bg-electric/15 px-3 py-1.5 font-mono text-[11px] font-medium text-electric transition hover:bg-electric/25"
            >
              BOOT AFRAZ.SYS
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToProgress(0.58)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-400/25 bg-slate-950/60 px-3 py-1.5 font-mono text-[11px] text-ink transition hover:border-electric/40 hover:text-electric"
            >
              <Cpu className="h-3.5 w-3.5" />
              INSPECT HARDWARE
            </button>
          </div>
        </div>

        {/* Top-right compact stack & social strip */}
        <div className="pointer-events-auto hidden max-w-xs flex-col gap-3 rounded-xl border border-zinc-400/20 bg-slate-950/60 p-4 backdrop-blur-md md:flex">
          <div className="font-mono text-[10px] tracking-[0.14em] text-muted">
            CORE STACK
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stack.map((item) => (
              <span
                key={item}
                className="rounded border border-zinc-400/20 bg-slate-900/75 px-2 py-0.5 font-mono text-[10px] text-ink/90"
              >
                {item}
              </span>
            ))}
          </div>
          <div className="border-t border-zinc-400/15 pt-2.5">
            <div className="mb-1.5 font-mono text-[10px] tracking-[0.14em] text-muted">
              EXTERNAL NODES
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {SOCIAL_LINKS.map(({ key, label }) => {
                const href = socials[key];
                if (!href) return null;
                return (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-mono text-[11px] text-ink/85 transition hover:text-electric"
                  >
                    {label}
                    <ArrowUpRight className="h-3 w-3 text-electric/80" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom hint bar */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-muted">
        <span className="rounded border border-zinc-400/15 bg-slate-950/60 px-2.5 py-1 backdrop-blur-sm">
          IDLE_ACT // 00%–15%
        </span>
        <span className="hidden rounded border border-zinc-400/15 bg-slate-950/60 px-2.5 py-1 backdrop-blur-sm sm:inline">
          SCROLL DOWN TO EXPLODE CHASSIS &amp; BOOT SYSTEM
        </span>
      </div>
    </div>
  );
}
