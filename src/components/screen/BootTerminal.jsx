import { Terminal } from 'lucide-react';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import { PROFILE_CONFIG, terminalBootLines } from '../../data/portfolioData.js';

const SOCIAL_LINE_MAP = [
  { token: 'GITHUB.COM/AFRAZ-DEV-PRO', key: 'github' },
  { token: 'LINKEDIN.COM/IN/AFRAZ-AHAMED-94601442B/', key: 'linkedin' },
  { token: 'LEETCODE.COM/U/XCA0MYVMUZ/', key: 'leetcode' },
  { token: 'CODEFORCES.COM/PROFILE/AFRAZVONLIFA', key: 'codeforces' },
];

function renderHighlightedSegments(text, keyPrefix) {
  const parts = text.split(/(AFRAZ\.SYS|\[ OK \])/g);
  return parts.map((part, idx) => {
    if (part === 'AFRAZ.SYS') {
      return (
        <span key={`${keyPrefix}-${idx}`} className="font-semibold text-[#38bdf8] drop-shadow-[0_0_8px_rgba(56,189,248,0.45)]">
          {part}
        </span>
      );
    }
    if (part === '[ OK ]') {
      return (
        <span
          key={`${keyPrefix}-${idx}`}
          className="ml-1 inline-block rounded border border-[#22d3ee]/35 bg-[#22d3ee]/10 px-1.5 py-px font-semibold text-[#22d3ee] shadow-[0_0_12px_rgba(34,211,238,0.25)]"
        >
          {part}
        </span>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function renderBootLine(line, idx, socials, isLastVisible) {
  if (line === '') {
    return <div key={idx} className="h-2.5 sm:h-3.5" aria-hidden="true" />;
  }

  if (line.startsWith('USER: ')) {
    const tokens = line.slice(6).split('//');
    return (
      <div
        key={idx}
        className="my-1 rounded-lg border border-[#a855f7]/25 bg-[#a855f7]/10 px-3 py-1.5 text-[9.5px] leading-relaxed text-[#e2e8f0] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:text-[11px] md:text-[12px]"
      >
        <span className="font-semibold text-[#a855f7]">USER: </span>
        <span className="text-[#22d3ee]">
          {tokens.map((segment, segIdx) => (
            <span key={segIdx}>
              {segIdx > 0 && (
                <>
                  {'//'}
                  <wbr />
                </>
              )}
              {segment}
            </span>
          ))}
        </span>
        {isLastVisible && (
          <span
            aria-hidden="true"
            className="ml-1.5 inline-block h-[13px] w-[7px] animate-pulse bg-[#22d3ee] align-middle shadow-[0_0_10px_#22d3ee]"
          />
        )}
      </div>
    );
  }

  if (line.startsWith('LINKED:')) {
    const matched = SOCIAL_LINE_MAP.find((entry) => line.includes(entry.token));
    if (matched) {
      const prefix = line.slice(0, line.indexOf(matched.token));
      const linkedPrefix = 'LINKED:';
      const middle = prefix.slice(linkedPrefix.length);
      const href = socials?.[matched.key];

      return (
        <div key={idx} className="flex flex-wrap items-baseline whitespace-pre-wrap text-slate-100">
          <span className="font-semibold text-[#22d3ee]">{linkedPrefix}</span>
          <span className="text-slate-300">{middle}</span>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded px-1 text-[#38bdf8] underline decoration-[#38bdf8]/45 underline-offset-4 transition hover:bg-[#38bdf8]/10 hover:text-[#22d3ee] hover:decoration-[#22d3ee]"
            >
              {matched.token}
            </a>
          ) : (
            <span>{matched.token}</span>
          )}
          {isLastVisible && (
            <span
              aria-hidden="true"
              className="ml-1.5 inline-block h-[13px] w-[7px] animate-pulse bg-[#38bdf8] align-middle shadow-[0_0_10px_#38bdf8]"
            />
          )}
        </div>
      );
    }
  }

  if (line === 'afraz@AFRAZ.SYS:~$ _') {
    return (
      <div key={idx} className="whitespace-pre-wrap pt-1 text-slate-100">
        <span className="text-[#22d3ee]">afraz</span>
        <span className="text-slate-400">@</span>
        <span className="font-semibold text-[#38bdf8]">AFRAZ.SYS</span>
        <span className="text-slate-400">:~$ </span>
        <span className="inline-block h-[14px] w-[8px] animate-pulse bg-[#38bdf8] align-middle shadow-[0_0_12px_#38bdf8]" />
      </div>
    );
  }

  return (
    <div key={idx} className="whitespace-pre-wrap text-slate-100">
      {renderHighlightedSegments(line, `line-${idx}`)}
      {isLastVisible && (
        <span
          aria-hidden="true"
          className="ml-1.5 inline-block h-[13px] w-[7px] animate-pulse bg-[#38bdf8] align-middle shadow-[0_0_10px_#38bdf8]"
        />
      )}
    </div>
  );
}

/**
 * Scroll-driven boot terminal for the 60%–75% act inside ScreenDisplay.
 */
export default function BootTerminal({
  progress: progressProp,
  profileConfig = PROFILE_CONFIG,
  showStaticPrompt = true,
  forceVisible = false,
  isActive = true,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;

  if (!forceVisible && (progress < 0.6 || progress >= 0.75)) return null;

  const lines = showStaticPrompt
    ? terminalBootLines
    : terminalBootLines.filter((line) => line !== 'afraz@AFRAZ.SYS:~$ _');

  // Reveal progressively across 60%–75% via (progress - 0.60) / 0.15; stay complete when viewed beyond 75%.
  const normalized =
    progress < 0.75
      ? Math.min(1, Math.max(0, (progress - 0.6) / 0.15))
      : 1;

  const visibleCount = Math.min(
    lines.length,
    Math.max(1, Math.floor(normalized * (lines.length - 1)) + 1),
  );
  const visibleLines = lines.slice(0, visibleCount);
  const socials = profileConfig?.socials ?? PROFILE_CONFIG.socials;
  const bootPct = Math.round(normalized * 100);

  return (
    <div
      aria-label="AFRAZ.SYS boot terminal"
      className={`flex h-full w-full flex-col overflow-hidden bg-[#0a1428]/60 font-mono text-slate-100 backdrop-blur-2xl ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Sleek Terminal Chrome */}
      <div className="relative flex items-center justify-between border-b border-white/10 bg-[#0a1428]/80 px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80 shadow-[0_0_6px_rgba(251,113,133,0.45)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80 shadow-[0_0_6px_rgba(252,211,77,0.45)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#22d3ee]/85 shadow-[0_0_6px_rgba(34,211,238,0.5)]" />
          </div>
          <div className="flex items-center gap-2 text-[11px] tracking-[0.08em] text-slate-200">
            <Terminal className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>AFRAZ.SYS // BOOTLOADER</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] tracking-[0.14em]">
          <span className="hidden text-slate-400 sm:inline">TTY0 · KERNEL INIT</span>
          <span className="rounded-full border border-[#38bdf8]/35 bg-[#38bdf8]/10 px-2 py-0.5 text-[#38bdf8]">
            {bootPct}%
          </span>
        </div>

        {/* Boot progress hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-white/5"
        >
          <div
            className="h-full bg-gradient-to-r from-[#38bdf8] via-[#22d3ee] to-[#a855f7] shadow-[0_0_10px_#38bdf8] transition-[width] duration-150 ease-out"
            style={{ width: `${bootPct}%` }}
          />
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4 text-[10px] leading-relaxed sm:p-6 sm:text-xs md:p-8 md:text-[13px]">
        <div className="space-y-1">
          {visibleLines.map((line, idx) => (
            <div
              key={idx}
              className="transition-all duration-200 ease-out"
              style={{ opacity: 1, transform: 'translateY(0)' }}
            >
              {renderBootLine(line, idx, socials, idx === visibleLines.length - 1)}
            </div>
          ))}
        </div>

        {/* Bottom cursor anchor when prompt is hosted by InteractivePrompt */}
        {!showStaticPrompt && (
          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
            <span className="text-[#22d3ee]">SYS_STATUS:</span>
            <span className="text-slate-200">
              {bootPct >= 95 ? 'ALL CORE MODULES MOUNTED' : 'STREAMING KERNEL HANDOFF...'}
            </span>
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-2 animate-pulse bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
