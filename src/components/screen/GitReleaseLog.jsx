import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Award, GitBranch, GitCommit, ShieldCheck, Terminal } from 'lucide-react';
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
    tone: 'green',
  },
  campusos: {
    hash: '7c3e10b',
    label: 'v2.4-release',
    branchRail: '*',
    tone: 'neutral',
  },
  afraga: {
    hash: '5b8d42a',
    label: 'v1.8-fork',
    branchRail: '|\\',
    tone: 'neutral',
  },
  'cyber-linux-lab': {
    hash: '3e1f90d',
    label: 'sec-audit-verified',
    branchRail: '| *',
    tone: 'green',
  },
  'afraz-kolkata': {
    hash: '1a0c44e',
    label: 'v1.0-init',
    branchRail: '*',
    tone: 'slate',
  },
};

const ALLOWED_PROJECT_IDS = new Set(Object.keys(RELEASE_META));

function extractHandle(url, pattern) {
  if (!url) return null;
  const match = url.match(pattern);
  return match?.[1] ?? null;
}

function getLabelClasses(tone) {
  switch (tone) {
    case 'green':
      return 'border-terminalGreen/50 bg-terminalGreen/15 text-terminalGreen';
    case 'neutral':
      return 'border-zinc-300/40 bg-zinc-300/10 text-zinc-200';
    default:
      return 'border-zinc-400/35 bg-zinc-400/10 text-ink';
  }
}

/**
 * Git release log and developer telemetry for the 75%–85% scroll act.
 */
export default function GitReleaseLog({
  progress: progressProp,
  projects: projectsProp = defaultProjects,
  telemetry: telemetryProp = telemetryFallback,
  profileConfig = PROFILE_CONFIG,
  forceVisible = false,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const isTelemetryAct = forceVisible || (progress >= 0.75 && progress < 0.85);

  const visibleProjects = useMemo(
    () => (projectsProp ?? defaultProjects).filter((project) => ALLOWED_PROJECT_IDS.has(project.id) && project.id !== 'cyber-linux-lab').slice(0, 4),
    [projectsProp],
  );

  const [selectedId, setSelectedId] = useState(visibleProjects[0]?.id ?? 'story-drafting');
  const [liveTelemetry, setLiveTelemetry] = useState(() => ({
    github: { ...telemetryProp.github, live: false },
    leetcode: { ...telemetryProp.leetcode, live: false },
    codeforces: { ...telemetryProp.codeforces, live: false },
  }));
  const [githubProfile, setGithubProfile] = useState({ detail: 'GitHub profile metrics loading', live: false });

  useEffect(() => {
    setLiveTelemetry({
      github: { ...telemetryProp.github, live: false },
      leetcode: { ...telemetryProp.leetcode, live: false },
      codeforces: { ...telemetryProp.codeforces, live: false },
    });
    setGithubProfile({ detail: 'GitHub profile metrics loading', live: false });
  }, [telemetryProp]);

  useEffect(() => {
    if (!isTelemetryAct) return undefined;

    const controller = new AbortController();
    const githubHandle = extractHandle(profileConfig?.socials?.github, /github\.com\/([^/?#]+)/i);
    const codeforcesHandle = extractHandle(
      profileConfig?.socials?.codeforces,
      /codeforces\.com\/profile\/([^/?#]+)/i,
    );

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
        setGithubProfile({
          detail: `@${data.login} · ${data.public_repos} public repos · ${data.followers} followers`,
          live: true,
        });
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
        setLiveTelemetry((prev) => ({
          ...prev,
          github: {
            ...prev.github,
            label: 'GitHub contributions',
            value: `${total.toLocaleString()} all-time contributions`,
            live: true,
          },
        }));
      } catch {
        if (controller.signal.aborted) return;
        setLiveTelemetry((prev) => ({
          ...prev,
          github: {
            ...prev.github,
            value: 'Contribution total unavailable',
            detail: prev.github.detail || 'Open GitHub to see the contribution graph',
            live: false,
          },
        }));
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
        setLiveTelemetry((prev) => ({
          ...prev,
          codeforces: {
            label: telemetryProp.codeforces.label,
            value: typeof user.rating === 'number' ? `Rating ${user.rating}` : telemetryProp.codeforces.value,
            detail: user.rank ? `${user.rank} · ${user.handle}` : `@${user.handle}`,
            live: true,
          },
        }));
      } catch {
        // Silent fallback to portfolioData.js telemetryFallback on network error or rate limit
      }
    }

    refreshGithub();
    refreshGithubContributions();
    refreshCodeforces();

    return () => controller.abort();
  }, [isTelemetryAct, profileConfig, telemetryProp]);

  if (!forceVisible && (progress < 0.75 || progress >= 0.85)) return null;

  const socials = profileConfig?.socials ?? PROFILE_CONFIG.socials;
  const cyberLab = (projectsProp ?? defaultProjects).find((project) => project.id === 'cyber-linux-lab');
  const labCredentials = cyberLab?.credentials ?? [];
  const telemetryCards = [
    { key: 'github', href: socials.github, data: { ...liveTelemetry.github, detail: githubProfile.detail }, accent: 'text-terminalGreen' },
    { key: 'leetcode', href: socials.leetcode, data: liveTelemetry.leetcode, accent: 'text-orange-300' },
    { key: 'codeforces', href: socials.codeforces, data: liveTelemetry.codeforces, accent: 'text-electric' },
  ];

  const activeCommitIndex = Math.min(
    visibleProjects.length - 1,
    Math.max(0, Math.floor(((progress - 0.75) / 0.1) * visibleProjects.length)),
  );

  return (
    <div
      aria-label="Git release log and telemetry"
      className="flex h-full w-full flex-col overflow-hidden bg-terminal font-mono text-ink"
    >
      {/* Terminal command bar */}
      <div className="flex items-center justify-between border-b border-zinc-400/15 bg-space/80 px-4 py-2 text-[11px] sm:px-6">
        <div className="flex items-center gap-2 text-ink">
          <GitBranch className="h-3.5 w-3.5 text-terminalGreen" />
          <span>git log --graph --decorate --oneline</span>
        </div>
        <span className="hidden text-[10px] tracking-[0.12em] text-muted sm:inline">
          4 PROJECTS + CERTIFICATES
        </span>
      </div>

      {/* Main split view */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 sm:p-5 lg:grid-cols-[1.65fr_1fr] lg:gap-5">
        {/* Git graph log column */}
        <div className="flex flex-col justify-start gap-2">
          {visibleProjects.map((project, index) => {
            const meta = RELEASE_META[project.id];
            const isSelected = selectedId === project.id;
            const isScrollFocused = index === activeCommitIndex;

            return (
              <div
                key={project.id}
                className={`group rounded-lg border transition ${
                  isSelected
                    ? 'border-electric/50 bg-electric/10'
                    : isScrollFocused
                      ? 'border-zinc-400/30 bg-space/75'
                      : 'border-zinc-400/10 bg-space/45 hover:border-zinc-400/30 hover:bg-space/70'
                }`}
              >
              <button type="button" onClick={() => setSelectedId(project.id)} aria-label={`Select ${project.title} release`} className="flex w-full items-stretch gap-2.5 px-2.5 py-2 text-left">
                {/* Graph rail */}
                <div className="flex w-7 shrink-0 flex-col items-center pt-0.5 text-[11px] leading-none">
                  <span
                    className={`font-semibold ${
                      meta.tone === 'green'
                        ? 'text-terminalGreen'
                        : meta.tone === 'neutral'
                          ? 'text-zinc-200'
                          : 'text-ink'
                    }`}
                  >
                    {meta.branchRail}
                  </span>
                  {index < visibleProjects.length - 1 && (
                    <span className="mt-1 h-full w-px bg-zinc-600/70" aria-hidden="true" />
                  )}
                </div>

                {/* Commit body */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px]">
                    <span className="text-muted">{meta.hash}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${getLabelClasses(meta.tone)}`}
                    >
                      <GitCommit className="h-2.5 w-2.5" />
                      ({meta.label})
                    </span>
                    <span className="rounded border border-zinc-400/20 bg-terminal px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-muted">
                      {project.kind}
                    </span>
                  </div>

                  <div className="mt-1 font-sans text-xs font-semibold text-ink sm:text-sm">
                    {project.title}
                  </div>

                  <p className="mt-0.5 line-clamp-2 font-sans text-[11px] leading-snug text-muted">
                    {project.description}
                  </p>

                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-zinc-800/80 px-1.5 py-0.5 text-[9px] text-ink/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
              {project.links?.length > 0 && <div className="ml-10 flex flex-wrap gap-x-3 gap-y-1 px-2.5 pb-2 font-mono text-[9px]">
                {project.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="inline-flex items-center gap-0.5 text-muted underline decoration-white/20 underline-offset-2 transition hover:text-ink hover:decoration-white/70">{link.label}<ArrowUpRight className="h-2.5 w-2.5" /></a>)}
              </div>}
              </div>
            );
          })}
        </div>

        {/* Telemetry cards column */}
        <aside className="flex flex-col gap-2.5 border-t border-zinc-400/15 pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-[10px] tracking-[0.14em] text-muted">
              <span className="flex items-center gap-1.5">
                <Terminal className="h-3 w-3 text-electric" />
                TELEMETRY NODES
              </span>
              <span className="flex items-center gap-1 text-terminalGreen">
                <ShieldCheck className="h-3 w-3" />
                VERIFIED
              </span>
            </div>

            <div className="space-y-2.5">
              {telemetryCards.map(({ key, href, data, accent }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg border border-zinc-400/20 bg-space/75 p-3 transition hover:border-electric/50 hover:bg-space"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-medium uppercase tracking-wider ${accent}`}>
                      {data.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[9px] text-muted">
                      {data.live ? 'LIVE' : 'FALLBACK'}
                      <ArrowUpRight className="h-3 w-3 text-electric" />
                    </span>
                  </div>
                  <div className="mt-1.5 font-sans text-sm font-semibold text-ink">
                    {data.value}
                  </div>
                  <div className="mt-0.5 text-[10px] text-muted">{data.detail}</div>
                </a>
              ))}
            </div>
          </div>

          <section className="rounded-lg border border-zinc-400/20 bg-space/50 p-2.5">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] text-electric">
              <Award className="h-3.5 w-3.5" />
              CERTIFICATES
            </div>
            <div className="space-y-1.5">
              {labCredentials.map((credential) => {
                const href = credential.credentialUrl ?? credential.programUrl;
                const hasCertificate = Boolean(credential.credentialUrl);
                return (
                  <article key={credential.id} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-2 rounded-md border border-zinc-400/15 bg-black/70 p-1.5">
                    <div className="flex h-[58px] flex-col justify-between rounded border border-white/15 bg-gradient-to-br from-zinc-800 to-black p-1.5" style={{ boxShadow: `inset 2px 0 0 ${credential.accent}` }} aria-hidden="true">
                      <span className="text-[7px] tracking-[0.08em] text-zinc-300">{credential.issuer.split(' · ')[0].toUpperCase()}</span>
                      <span className="text-[9px] font-bold leading-tight" style={{ color: credential.accent }}>{credential.type === 'LINUX WARGAME' ? 'LINUX\nLAB' : 'COMPLETION\nRECORD'}</span>
                      <span className="text-[6px] tracking-[0.1em] text-zinc-500">AFRAZ AHAMED</span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-sans text-[10px] font-semibold leading-snug text-ink">{credential.title}</h3>
                      <p className="mt-0.5 line-clamp-1 text-[9px] text-muted">{credential.summary}</p>
                      <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[9px] font-medium text-electric underline decoration-electric/40 underline-offset-2 hover:decoration-electric">
                        {hasCertificate ? 'Open certificate' : 'Open Linux lab'}
                        <ArrowUpRight className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="mt-2 text-[8px] leading-relaxed text-zinc-500">GitHub total follows the public contribution graph; it includes contribution types beyond commits.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
