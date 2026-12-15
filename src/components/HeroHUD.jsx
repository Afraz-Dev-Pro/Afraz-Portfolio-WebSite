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
 * Glassmorphic Hero HUD visible during the 0%–15% idle act before hardware explosion.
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

  const fadeOut = progress <= 0.10 ? 0 : Math.min(1, (progress - 0.10) / 0.06);
  const opacity = 1 - fadeOut;
  const translateY = -14 * fadeOut;
  const scale = 1 - 0.02 * fadeOut;
  const isInteractive = progress < 0.15;

  const stack = profileConfig.coreStack ?? [];
  const socials = profileConfig.socials ?? {};

  return (
    <div
      aria-label="Hero overview"
      className="pointer-events-none absolute inset-x-0 top-20 bottom-12 z-10 flex flex-col justify-between bg-transparent px-4 py-2 sm:top-16 sm:px-8 sm:py-4"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        transition: 'opacity 140ms linear, transform 140ms linear',
      }}
    >
      {/* Top identity & stack row */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div
          className={`${
            isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          } max-w-md rounded-2xl border border-white/10 bg-[#0a1428]/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-5`}
        >
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#22d3ee]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#22d3ee] shadow-[0_0_10px_#22d3ee]" />
            SYSTEMS ONLINE // IDLE ACT
          </div>

          <h1 className="mt-2 font-sans text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {profileConfig.name}
          </h1>

          <p className="mt-1 font-mono text-xs text-[#38bdf8]">
            Developer · Cybersecurity · Android &amp; Web Systems
          </p>

          <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 font-mono text-[11px] leading-relaxed text-slate-300">
            <div className="flex items-start gap-2">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
              <span>{profileConfig.education}</span>
            </div>
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-[#a855f7]" />
              <span>{profileConfig.location}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToProgress(0.74)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#38bdf8]/45 bg-[#38bdf8]/15 px-3.5 py-1.5 font-mono text-[11px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:border-[#22d3ee]/70 hover:bg-[#38bdf8]/25 hover:text-[#22d3ee]"
            >
              BOOT AFRAZ.SYS
              <ChevronDown className="h-3.5 w-3.5 text-[#38bdf8]" />
            </button>
            <button
              type="button"
              onClick={() => scrollToProgress(0.30)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0a1428]/70 px-3.5 py-1.5 font-mono text-[11px] text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition hover:border-[#a855f7]/50 hover:text-white"
            >
              <Cpu className="h-3.5 w-3.5 text-[#a855f7]" />
              INSPECT HARDWARE
            </button>
          </div>
        </div>

        {/* Top-right compact stack & social strip */}
        <div
          className={`${
            isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          } hidden max-w-xs flex-col gap-3 rounded-2xl border border-white/10 bg-[#0a1428]/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:flex`}
        >
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-slate-400">
            <span>CORE STACK</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stack.map((item) => (
              <span
                key={item}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-[#38bdf8]/40 hover:text-[#38bdf8]"
              >
                {item}
              </span>
            ))}
          </div>
          <div className="border-t border-white/10 pt-2.5">
            <div className="mb-1.5 font-mono text-[10px] tracking-[0.14em] text-slate-400">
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
                    className="inline-flex items-center gap-0.5 font-mono text-[11px] text-slate-200 transition hover:text-[#22d3ee]"
                  >
                    {label}
                    <ArrowUpRight className="h-3 w-3 text-[#38bdf8]" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom hint bar */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-slate-300">
        <span className="rounded-full border border-white/10 bg-[#0a1428]/60 px-3 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
          IDLE_ACT // 00%–15%
        </span>
        <span className="hidden rounded-full border border-white/10 bg-[#0a1428]/60 px-3 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:inline">
          SCROLL DOWN TO EXPLODE CHASSIS &amp; BOOT SYSTEM
        </span>
      </div>
    </div>
  );
}
