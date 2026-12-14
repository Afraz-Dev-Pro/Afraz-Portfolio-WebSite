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
        <span key={`${keyPrefix}-${idx}`} className="text-electric">
          {part}
        </span>
      );
    }
    if (part === '[ OK ]') {
      return (
        <span key={`${keyPrefix}-${idx}`} className="font-semibold text-terminalGreen">
          {part}
        </span>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function renderBootLine(line, idx, socials) {
  if (line === '') {
    return <div key={idx} className="h-3 sm:h-4" aria-hidden="true" />;
  }

  if (line.startsWith('USER: ')) {
    return (
      <div key={idx} className="whitespace-pre-wrap break-all text-electric sm:break-words">
        {line}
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
        <div key={idx} className="whitespace-pre-wrap text-ink">
          <span className="font-semibold text-terminalGreen">{linkedPrefix}</span>
          <span>{middle}</span>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-electric/45 underline-offset-4 transition-colors hover:text-electric"
            >
              {matched.token}
            </a>
          ) : (
            <span>{matched.token}</span>
          )}
        </div>
      );
    }
  }

  if (line === 'afraz@AFRAZ.SYS:~$ _') {
    return (
      <div key={idx} className="whitespace-pre-wrap text-ink">
        <span>afraz@</span>
        <span className="text-electric">AFRAZ.SYS</span>
        <span>:~$ </span>
        <span className="inline-block animate-pulse text-electric">_</span>
      </div>
    );
  }

  return (
    <div key={idx} className="whitespace-pre-wrap text-ink">
      {renderHighlightedSegments(line, `line-${idx}`)}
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
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;

  if (!forceVisible && (progress < 0.58 || progress >= 0.75)) return null;

  const lines = showStaticPrompt
    ? terminalBootLines
    : terminalBootLines.filter((line) => line !== 'afraz@AFRAZ.SYS:~$ _');

  const normalized = forceVisible
    ? Math.min(1, Math.max(0, (progress - 0.88) / 0.08))
    : Math.min(1, Math.max(0, (progress - 0.6) / 0.13));
  const visibleCount = Math.min(
    lines.length,
    Math.max(1, Math.floor(normalized * (lines.length - 1)) + 1),
  );
  const visibleLines = lines.slice(0, visibleCount);
  const socials = profileConfig?.socials ?? PROFILE_CONFIG.socials;

  return (
    <div
      aria-label="AFRAZ.SYS boot terminal"
      className="flex h-full w-full flex-col justify-between overflow-y-auto bg-terminal p-4 font-mono text-[10px] leading-relaxed text-ink sm:p-6 sm:text-xs md:p-8 md:text-[13px]"
    >
      <div className="space-y-0.5">
        {visibleLines.map((line, idx) => renderBootLine(line, idx, socials))}
      </div>
    </div>
  );
}
