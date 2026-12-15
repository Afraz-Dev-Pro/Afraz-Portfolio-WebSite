import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitBranch,
  GitCommit,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import {
  PROFILE_CONFIG,
  projects as defaultProjects,
  telemetryFallback,
} from '../../data/portfolioData.js';

const RELEASE_META = {
  'story-drafting': {
    hash: '9f4a21c',
    label: 'HEAD -> main',
    branchRail: '*',
    tone: 'cyan',
  },
  campusos: {
    hash: '7c3e10b',
    label: 'v2.4-release',
    branchRail: '*',
    tone: 'blue',
  },
  afraga: {
    hash: '5b8d42a',
    label: 'v1.8-fork',
    branchRail: '|\\',
    tone: 'purple',
  },
  'cyber-linux-lab': {
    hash: '3e1f90d',
    label: 'sec-audit-verified',
    branchRail: '| *',
    tone: 'cyan',
  },
  'afraz-kolkata': {
    hash: '1a0c44e',
    label: 'v1.0-init',
    branchRail: '*',
    tone: 'blue',
  },
};

const ALLOWED_PROJECT_IDS = new Set(Object.keys(RELEASE_META));
const telemetryCache = new Map();

const LOCAL_PDF_CANDIDATES = {
  'deloitte-cyber': ['/certs/deloitte.pdf', '/deloitte.pdf', '/certs/deloitte-cyber.pdf'],
  'mastercard-cyber': ['/certs/mastercard.pdf', '/mastercard.pdf', '/certs/mastercard-cyber.pdf'],
  walmart: ['/certs/walmart.pdf', '/walmart.pdf', '/certs/walmart-certificate.pdf'],
};

function extractHandle(url, pattern) {
  if (!url) return null;
  const match = url.match(pattern);
  return match?.[1] ?? null;
}

function getLabelClasses(tone) {
  switch (tone) {
    case 'cyan':
      return 'border-[#22d3ee]/45 bg-[#22d3ee]/15 text-[#22d3ee]';
    case 'purple':
      return 'border-[#a855f7]/45 bg-[#a855f7]/15 text-[#d8b4fe]';
    default:
      return 'border-[#38bdf8]/45 bg-[#38bdf8]/15 text-[#38bdf8]';
  }
}

function getNodeGlowClasses(tone) {
  switch (tone) {
    case 'cyan':
      return 'border-[#22d3ee] bg-[#22d3ee] shadow-[0_0_12px_#22d3ee]';
    case 'purple':
      return 'border-[#a855f7] bg-[#a855f7] shadow-[0_0_12px_#a855f7]';
    default:
      return 'border-[#38bdf8] bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]';
  }
}

async function resolveLocalPdfUrl(credentialId, signal) {
  const candidates = LOCAL_PDF_CANDIDATES[credentialId] ?? [];
  for (const path of candidates) {
    try {
      const response = await fetch(path, { method: 'HEAD', signal });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.toLowerCase().includes('application/pdf')) {
        return path;
      }
    } catch {
      // Continue checking remaining candidate paths or fall back to remote credential URL.
    }
  }
  return null;
}

function CertificatePreviewModal({ credential, resolvedPdfUrl, onClose }) {
  const isFirefox = typeof navigator !== 'undefined' && /firefox/i.test(navigator.userAgent);
  // Firefox's pdf.js <canvas> can paint blank inside accelerated modals; start on the crisp certificate card and allow toggling inline PDF.
  const [embedFallback, setEmbedFallback] = useState(isFirefox);

  useEffect(() => {
    setEmbedFallback(isFirefox);
  }, [credential, resolvedPdfUrl, isFirefox]);

  useEffect(() => {
    if (!credential) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [credential, onClose]);

  if (!credential) return null;

  const pdfUrl = resolvedPdfUrl || credential.credentialUrl;
  const externalUrl = pdfUrl || credential.programUrl;
  const hasPdfPreview = Boolean(pdfUrl) && !embedFallback;
  const issuerName = credential.issuer.split(' · ')[0];

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${credential.title} preview`}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#040914]/85 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex h-[min(86vh,740px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a1428] font-mono text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_32px_90px_rgba(0,0,0,0.85)]"
      >
        {/* Modal Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#081020] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#22d3ee]">
              <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
              <span>{credential.issuer.toUpperCase()}</span>
              <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-300">
                {credential.type}
              </span>
            </div>
            <h3 className="mt-1 truncate font-sans text-sm font-semibold text-white sm:text-base">
              {credential.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {pdfUrl && (
              <button
                type="button"
                onClick={() => setEmbedFallback((prev) => !prev)}
                className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[10px] text-slate-200 transition hover:border-[#38bdf8]/40 hover:text-white"
              >
                {embedFallback ? 'Try Inline PDF' : 'Certificate Summary'}
              </button>
            )}
            {externalUrl && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#38bdf8]/50 bg-[#38bdf8]/20 px-3 py-1.5 text-[11px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition hover:border-[#22d3ee] hover:bg-[#38bdf8]/30"
              >
                Open in New Tab
                <ExternalLink className="h-3.5 w-3.5 text-[#22d3ee]" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-300 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Preview Stage or Crisp Verified Certificate Summary */}
        <div className="relative min-h-0 flex-1 overflow-y-auto bg-[#060d1c]">
          {hasPdfPreview ? (
            <div className="flex h-full w-full flex-col">
              <object
                data={pdfUrl}
                type="application/pdf"
                className="h-full w-full flex-1 bg-white"
                onError={() => setEmbedFallback(true)}
              >
                <iframe
                  title={`${credential.title} PDF preview`}
                  src={pdfUrl}
                  className="h-full w-full border-0 bg-white"
                  onError={() => setEmbedFallback(true)}
                />
              </object>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#081020] px-4 py-2 text-[10px] text-slate-400">
                <span>If the inline PDF renders blank in your browser, open the official document in a new tab.</span>
                <button
                  type="button"
                  onClick={() => setEmbedFallback(true)}
                  className="text-[#38bdf8] underline decoration-[#38bdf8]/40 underline-offset-2 hover:text-[#22d3ee]"
                >
                  View Certificate Summary
                </button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-full flex-col items-center justify-center p-5 sm:p-8">
              <div
                className="w-full max-w-xl rounded-2xl border border-white/15 bg-gradient-to-br from-[#0f1f3d] via-[#0a1428] to-[#060d1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_24px_64px_rgba(0,0,0,0.6)] sm:p-8"
                style={{ boxShadow: `inset 4px 0 0 ${credential.accent}, 0 24px 64px rgba(0,0,0,0.6)` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-slate-200">
                    <Award className="h-3.5 w-3.5" style={{ color: credential.accent }} />
                    {issuerName.toUpperCase()} · {credential.type}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#22d3ee]/35 bg-[#22d3ee]/10 px-2.5 py-0.5 text-[10px] text-[#22d3ee]">
                    <CheckCircle2 className="h-3 w-3" />
                    VERIFIED RECORD
                  </span>
                </div>

                <div className="mt-6 border-y border-white/10 py-5">
                  <div className="text-[10px] tracking-[0.16em] text-slate-400">AWARDED TO</div>
                  <div className="mt-1 font-sans text-xl font-semibold text-white sm:text-2xl">
                    Afraz Ahamed
                  </div>
                  <h4 className="mt-3 font-sans text-base font-medium text-[#38bdf8] sm:text-lg">
                    {credential.title}
                  </h4>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-slate-300">
                    {credential.summary} Issued by {credential.issuer}.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="max-w-sm text-[10px] leading-relaxed text-slate-400">
                    {credential.credentialUrl
                      ? isFirefox
                        ? 'Firefox PDF canvas preview can render blank inside embedded frames; open the official Forage PDF directly in a new tab.'
                        : 'Open the official PDF certificate in a new tab or toggle inline PDF preview above.'
                      : 'Interactive Linux CLI security lab hosted on OverTheWire.'}
                  </p>
                  {externalUrl && (
                    <a
                      href={externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-[#38bdf8]/55 bg-[#38bdf8]/20 px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition hover:border-[#22d3ee] hover:bg-[#38bdf8]/30"
                    >
                      Open Official {credential.credentialUrl ? 'PDF' : 'Lab'}
                      <ExternalLink className="h-3.5 w-3.5 text-[#22d3ee]" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modalNode;
  return createPortal(modalNode, document.body);
}

/**
 * Git release log, developer telemetry, and certification bar for the 75%–85% scroll act.
 */
export default function GitReleaseLog({
  progress: progressProp,
  projects: projectsProp = defaultProjects,
  telemetry: telemetryProp = telemetryFallback,
  profileConfig = PROFILE_CONFIG,
  forceVisible = false,
  isActive = true,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const shouldFetchTelemetry = forceVisible || progress >= 0.6;
  const githubHandle = extractHandle(profileConfig?.socials?.github, /github\.com\/([^/?#]+)/i);
  const codeforcesHandle = extractHandle(
    profileConfig?.socials?.codeforces,
    /codeforces\.com\/profile\/([^/?#]+)/i,
  );
  const cacheKey = `${githubHandle ?? ''}::${codeforcesHandle ?? ''}`;
  const cachedEntry = telemetryCache.get(cacheKey);

  const visibleProjects = useMemo(
    () =>
      (projectsProp ?? defaultProjects)
        .filter((project) => ALLOWED_PROJECT_IDS.has(project.id) && project.id !== 'cyber-linux-lab')
        .slice(0, 4),
    [projectsProp],
  );

  const [selectedId, setSelectedId] = useState(visibleProjects[0]?.id ?? 'story-drafting');
  const [liveTelemetry, setLiveTelemetry] = useState(() =>
    cachedEntry?.liveTelemetry ?? {
      github: { ...telemetryProp.github, live: false },
      leetcode: { ...telemetryProp.leetcode, live: false },
      codeforces: { ...telemetryProp.codeforces, live: false },
    },
  );
  const [githubProfile, setGithubProfile] = useState(
    () =>
      cachedEntry?.githubProfile ?? {
        detail: 'GitHub profile metrics loading',
        live: false,
      },
  );

  const [activeCredential, setActiveCredential] = useState(null);
  const [resolvedLocalPdfs, setResolvedLocalPdfs] = useState({});

  useEffect(() => {
    const existing = telemetryCache.get(cacheKey);
    if (existing) {
      setLiveTelemetry(existing.liveTelemetry);
      setGithubProfile(existing.githubProfile);
      return;
    }
    setLiveTelemetry({
      github: { ...telemetryProp.github, live: false },
      leetcode: { ...telemetryProp.leetcode, live: false },
      codeforces: { ...telemetryProp.codeforces, live: false },
    });
    setGithubProfile({ detail: 'GitHub profile metrics loading', live: false });
  }, [cacheKey, telemetryProp]);

  useEffect(() => {
    if (!shouldFetchTelemetry || telemetryCache.has(cacheKey)) return undefined;

    const controller = new AbortController();
    const nextCache = {
      liveTelemetry: {
        github: { ...telemetryProp.github, live: false },
        leetcode: { ...telemetryProp.leetcode, live: false },
        codeforces: { ...telemetryProp.codeforces, live: false },
      },
      githubProfile: { detail: 'GitHub profile metrics loading', live: false },
    };

    async function refreshGithub() {
      if (!githubHandle) return;
      try {
        const res = await fetch(`https://api.github.com/users/${encodeURIComponent(githubHandle)}`, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data?.public_repos !== 'number') return;
        const profileState = {
          detail: `@${data.login} · ${data.public_repos} public repos · ${data.followers} followers`,
          live: true,
        };
        nextCache.githubProfile = profileState;
        setGithubProfile(profileState);
      } catch {
        // Silent fallback to portfolioData.js telemetryFallback on network error or rate limit
      }
    }

    async function refreshGithubContributions() {
      if (!githubHandle) return;
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(githubHandle)}?y=all`,
          { signal: controller.signal, headers: { Accept: 'application/json' } },
        );
        if (!res.ok) throw new Error('Contribution API unavailable');
        const data = await res.json();
        const yearlyTotals = Object.values(data?.total ?? {});
        if (yearlyTotals.length === 0) throw new Error('Contribution total missing');
        const total = yearlyTotals.reduce((sum, yearlyTotal) => {
          const count = Number(yearlyTotal);
          return sum + (Number.isFinite(count) ? count : 0);
        }, 0);
        setLiveTelemetry((prev) => {
          const updated = {
            ...prev,
            github: {
              ...prev.github,
              label: 'GitHub contributions',
              value: `${total.toLocaleString()} all-time contributions`,
              live: true,
            },
          };
          nextCache.liveTelemetry = updated;
          return updated;
        });
      } catch {
        if (controller.signal.aborted) return;
        setLiveTelemetry((prev) => {
          const updated = {
            ...prev,
            github: {
              ...prev.github,
              value: 'Contribution total unavailable',
              detail: prev.github.detail || 'Open GitHub to see the contribution graph',
              live: false,
            },
          };
          nextCache.liveTelemetry = updated;
          return updated;
        });
      }
    }

    async function refreshCodeforces() {
      if (!codeforcesHandle) return;
      try {
        const res = await fetch(
          `https://codeforces.com/api/user.info?handles=${encodeURIComponent(codeforcesHandle)}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = await res.json();
        const user = data?.status === 'OK' && Array.isArray(data?.result) ? data.result[0] : null;
        if (!user) return;
        setLiveTelemetry((prev) => {
          const updated = {
            ...prev,
            codeforces: {
              label: telemetryProp.codeforces.label,
              value: typeof user.rating === 'number' ? `Rating ${user.rating}` : telemetryProp.codeforces.value,
              detail: user.rank ? `${user.rank} · ${user.handle}` : `@${user.handle}`,
              live: true,
            },
          };
          nextCache.liveTelemetry = updated;
          return updated;
        });
      } catch {
        // Silent fallback to portfolioData.js telemetryFallback on network error or rate limit
      }
    }

    Promise.allSettled([refreshGithub(), refreshGithubContributions(), refreshCodeforces()]).then(() => {
      if (!controller.signal.aborted) {
        telemetryCache.set(cacheKey, nextCache);
      }
    });

    return () => controller.abort();
  }, [shouldFetchTelemetry, cacheKey, githubHandle, codeforcesHandle, telemetryProp]);

  const cyberLab = (projectsProp ?? defaultProjects).find((project) => project.id === 'cyber-linux-lab');
  const labCredentials = cyberLab?.credentials ?? [];

  useEffect(() => {
    if (!activeCredential || resolvedLocalPdfs[activeCredential.id] !== undefined) return undefined;
    const controller = new AbortController();
    resolveLocalPdfUrl(activeCredential.id, controller.signal).then((localPath) => {
      if (!controller.signal.aborted) {
        setResolvedLocalPdfs((prev) => ({ ...prev, [activeCredential.id]: localPath }));
      }
    });
    return () => controller.abort();
  }, [activeCredential, resolvedLocalPdfs]);

  if (!forceVisible && (progress < 0.75 || progress >= 0.85)) return null;

  const socials = profileConfig?.socials ?? PROFILE_CONFIG.socials;
  const telemetryCards = [
    {
      key: 'github',
      href: socials.github,
      data: { ...liveTelemetry.github, detail: githubProfile.detail },
      accentText: 'text-[#22d3ee]',
      accentBorder: 'hover:border-[#22d3ee]/45',
      glowDot: 'bg-[#22d3ee] shadow-[0_0_8px_#22d3ee]',
    },
    {
      key: 'leetcode',
      href: socials.leetcode,
      data: liveTelemetry.leetcode,
      accentText: 'text-[#38bdf8]',
      accentBorder: 'hover:border-[#38bdf8]/45',
      glowDot: 'bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]',
    },
    {
      key: 'codeforces',
      href: socials.codeforces,
      data: liveTelemetry.codeforces,
      accentText: 'text-[#a855f7]',
      accentBorder: 'hover:border-[#a855f7]/45',
      glowDot: 'bg-[#a855f7] shadow-[0_0_8px_#a855f7]',
    },
  ];

  const activeCommitIndex = Math.min(
    visibleProjects.length - 1,
    Math.max(0, Math.floor(((progress - 0.75) / 0.1) * visibleProjects.length)),
  );

  return (
    <div
      aria-label="Git release log and telemetry"
      className={`flex h-full w-full flex-col overflow-hidden bg-[#0a1428]/60 font-mono text-slate-100 backdrop-blur-2xl ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Terminal command bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0a1428]/80 px-4 py-2 text-[11px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-6">
        <div className="flex items-center gap-2 text-slate-100">
          <GitBranch className="h-3.5 w-3.5 text-[#22d3ee]" />
          <span>git log --graph --decorate --oneline</span>
        </div>
        <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] tracking-[0.12em] text-slate-300 sm:inline">
          4 PROJECTS + CERTIFICATIONS
        </span>
      </div>

      {/* Main split view */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 sm:p-4 md:grid-cols-[1.4fr_1fr] md:gap-4">
        {/* Git graph log column */}
        <div className="flex flex-col justify-start gap-2">
          {visibleProjects.map((project, index) => {
            const meta = RELEASE_META[project.id];
            const isSelected = selectedId === project.id;
            const isScrollFocused = index === activeCommitIndex;

            return (
              <div
                key={project.id}
                className={`group relative rounded-xl border transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${
                  isSelected
                    ? 'border-[#38bdf8]/55 bg-[#38bdf8]/10 shadow-[0_0_24px_rgba(56,189,248,0.12),inset_0_1px_0_rgba(255,255,255,0.16)]'
                    : isScrollFocused
                      ? 'border-white/20 bg-[#0a1428]/75'
                      : 'border-white/10 bg-[#0a1428]/50 hover:border-white/25 hover:bg-[#0a1428]/75'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(project.id)}
                  aria-label={`Select ${project.title} release`}
                  className="flex w-full items-stretch gap-2.5 px-3 py-2 text-left"
                >
                  {/* Glowing Git Graph Rail */}
                  <div className="flex w-6 shrink-0 flex-col items-center pt-1">
                    <span
                      className={`h-2.5 w-2.5 rounded-full border-2 transition-transform duration-200 group-hover:scale-110 ${getNodeGlowClasses(meta.tone)}`}
                      aria-hidden="true"
                    />
                    <span className="mt-1 text-[9px] text-slate-400">{meta.branchRail}</span>
                    {index < visibleProjects.length - 1 && (
                      <span
                        className="mt-1 h-full w-[1.5px] bg-gradient-to-b from-[#38bdf8]/60 via-[#22d3ee]/40 to-[#a855f7]/40"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Commit body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="text-slate-400">{meta.hash}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-medium ${getLabelClasses(meta.tone)}`}
                      >
                        <GitCommit className="h-2.5 w-2.5" />
                        ({meta.label})
                      </span>
                      <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-slate-300">
                        {project.kind}
                      </span>
                    </div>

                    <div className="mt-1 font-sans text-xs font-semibold text-white sm:text-[13px]">
                      {project.title}
                    </div>

                    <p className="mt-0.5 line-clamp-2 font-sans text-[11px] leading-snug text-slate-300/85">
                      {project.description}
                    </p>

                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>

                {project.links?.length > 0 && (
                  <div className="ml-8 flex flex-wrap gap-x-3 gap-y-1 px-3 pb-2 font-mono text-[9.5px]">
                    {project.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-0.5 text-[#38bdf8] underline decoration-[#38bdf8]/35 underline-offset-2 transition hover:text-[#22d3ee] hover:decoration-[#22d3ee]"
                      >
                        {link.label}
                        <ArrowUpRight className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Telemetry & Certification column */}
        <aside className="flex flex-col gap-2.5 border-t border-white/10 pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[10px] tracking-[0.14em] text-slate-400">
              <span className="flex items-center gap-1.5">
                <Terminal className="h-3 w-3 text-[#38bdf8]" />
                TELEMETRY NODES
              </span>
              <span className="flex items-center gap-1 text-[#22d3ee]">
                <ShieldCheck className="h-3 w-3" />
                VERIFIED
              </span>
            </div>

            <div className="space-y-1.5">
              {telemetryCards.map(({ key, href, data, accentText, accentBorder, glowDot }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block rounded-xl border border-white/10 bg-[#0a1428]/75 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#0a1428]/95 ${accentBorder}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider ${accentText}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${glowDot}`} aria-hidden="true" />
                      {data.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[8.5px] text-slate-300">
                      {data.live ? 'LIVE' : 'FALLBACK'}
                      <ArrowUpRight className="h-2.5 w-2.5 text-[#38bdf8]" />
                    </span>
                  </div>
                  <div className="mt-1 font-sans text-xs font-semibold tabular-nums text-white sm:text-[13px]">
                    {data.value}
                  </div>
                  <div className="mt-0.5 truncate text-[9.5px] text-slate-400">{data.detail}</div>
                </a>
              ))}
            </div>
          </div>

          {/* Certification Bar */}
          <section className="rounded-xl border border-white/10 bg-[#0a1428]/75 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold tracking-[0.12em]">
              <span className="flex items-center gap-1.5 text-[#38bdf8]">
                <Award className="h-3.5 w-3.5" />
                CERTIFICATION BAR
              </span>
              <span className="text-[9px] font-normal text-slate-400">CLICK TO PREVIEW</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {labCredentials.map((credential) => {
                const hasCertificate = Boolean(credential.credentialUrl);
                return (
                  <button
                    key={credential.id}
                    type="button"
                    onClick={() => setActiveCredential(credential)}
                    className="group grid w-full grid-cols-[44px_minmax(0,1fr)] items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-left transition hover:border-[#38bdf8]/45 hover:bg-[#38bdf8]/10"
                  >
                    <div
                      className="flex h-[42px] flex-col justify-between rounded-md border border-white/15 bg-gradient-to-br from-[#0f1f3d] to-[#060d1c] p-1"
                      style={{ boxShadow: `inset 2px 0 0 ${credential.accent}` }}
                      aria-hidden="true"
                    >
                      <span className="truncate text-[6.5px] tracking-[0.06em] text-slate-300">
                        {credential.issuer.split(' · ')[0].toUpperCase()}
                      </span>
                      <span
                        className="whitespace-pre-line text-[7.5px] font-bold leading-tight"
                        style={{ color: credential.accent }}
                      >
                        {credential.type === 'LINUX WARGAME' ? 'LINUX\nLAB' : 'CERT\nPDF'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="line-clamp-1 font-sans text-[10.5px] font-semibold text-white group-hover:text-[#22d3ee]">
                        {credential.title}
                      </h3>
                      <div className="mt-0.5 flex items-center justify-between gap-2 text-[9px]">
                        <span className="truncate text-slate-400">{credential.issuer}</span>
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-[#38bdf8]">
                          {hasCertificate ? 'Preview' : 'Lab'}
                          <ArrowUpRight className="h-2.5 w-2.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-1.5 text-[8px] leading-relaxed text-slate-400">
              GitHub total follows the public contribution graph; it includes contribution types beyond commits.
            </p>
          </section>
        </aside>
      </div>

      {/* Certificate / PDF Preview Modal */}
      <CertificatePreviewModal
        credential={activeCredential}
        resolvedPdfUrl={activeCredential ? resolvedLocalPdfs[activeCredential.id] : null}
        onClose={() => setActiveCredential(null)}
      />
    </div>
  );
}
