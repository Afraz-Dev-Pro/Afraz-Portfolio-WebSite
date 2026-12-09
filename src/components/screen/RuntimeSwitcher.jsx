import { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  IndianRupee,
  Layers,
  Package,
  ScanLine,
  Search,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import { projects as defaultProjects } from '../../data/portfolioData.js';

const ANDROID_IDS = ['campusos', 'afraga', 'afraz-kolkata'];

const MANGA_ITEMS = [
  { id: 'm1', title: 'Starlight Circuit', genre: 'Sci-Fi', source: 'Ext-Alpha', palette: 'from-sky-500/35 via-indigo-900/80 to-slate-950' },
  { id: 'm2', title: 'Iron Blade Protocol', genre: 'Action', source: 'Ext-Beta', palette: 'from-rose-500/30 via-slate-900/90 to-slate-950' },
  { id: 'm3', title: 'Midnight Kernel', genre: 'Sci-Fi', source: 'Ext-Alpha', palette: 'from-emerald-500/30 via-slate-900/85 to-slate-950' },
  { id: 'm4', title: 'Monsoon Echoes', genre: 'Slice', source: 'Ext-Gamma', palette: 'from-violet-500/35 via-purple-950/85 to-slate-950' },
];

const CONSTELLATION_NODES = [
  { id: 'inciting', label: 'Prologue', x: 26, y: 32, arc: 'Signal received from an abandoned orbital archive.' },
  { id: 'ally', label: 'Archivist', x: 64, y: 24, arc: 'Character vision board links the lost cipher.' },
  { id: 'fracture', label: 'Rift', x: 46, y: 58, arc: 'Two branching timelines collide in chapter four.' },
  { id: 'climax', label: 'Apex', x: 80, y: 72, arc: 'Constellation resolves into the final choice.' },
];

const CONSTELLATION_EDGES = [
  ['inciting', 'ally'],
  ['inciting', 'fracture'],
  ['ally', 'fracture'],
  ['fracture', 'climax'],
  ['ally', 'climax'],
];

const STAR_COORDS = [
  { top: '12%', left: '14%', size: 2 },
  { top: '20%', left: '78%', size: 3 },
  { top: '34%', left: '88%', size: 2 },
  { top: '48%', left: '10%', size: 2 },
  { top: '76%', left: '18%', size: 3 },
  { top: '84%', left: '82%', size: 2 },
  { top: '16%', left: '48%', size: 2 },
  { top: '68%', left: '62%', size: 2 },
];

function CampusOSMock() {
  const [subTab, setSubTab] = useState('bunk');
  const [attended, setAttended] = useState(18);
  const [total, setTotal] = useState(22);
  const [amountPaise, setAmountPaise] = useState(45000);
  const [members, setMembers] = useState(3);

  const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
  const safeToBunk = Math.max(0, Math.floor(attended / 0.75 - total));
  const neededFor75 = pct >= 75 ? 0 : Math.max(0, Math.ceil((0.75 * total - attended) / 0.25));

  const perPersonPaise = Math.floor(amountPaise / members);
  const remainderPaise = amountPaise % members;
  const formatInr = (paise) => `₹${(paise / 100).toFixed(2)}`;

  return (
    <div className="flex h-full flex-col justify-between bg-[#0B1220] p-3 text-ink">
      <div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-electric">CampusOS</span>
          <span className="rounded bg-terminalGreen/15 px-1.5 py-0.5 text-[9px] text-terminalGreen">
            OFFLINE ROOM DB
          </span>
        </div>

        {/* Sub-view switcher */}
        <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-space p-1 text-[10px]">
          <button
            type="button"
            onClick={() => setSubTab('bunk')}
            className={`rounded-md py-1 font-medium transition ${
              subTab === 'bunk' ? 'bg-electric text-space' : 'text-muted hover:text-ink'
            }`}
          >
            Bunk Meter
          </button>
          <button
            type="button"
            onClick={() => setSubTab('upi')}
            className={`rounded-md py-1 font-medium transition ${
              subTab === 'upi' ? 'bg-electric text-space' : 'text-muted hover:text-ink'
            }`}
          >
            UPI Split
          </button>
        </div>

        {subTab === 'bunk' ? (
          <div className="mt-2.5 space-y-2 rounded-xl border border-slate-400/15 bg-space/80 p-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] text-muted">CS-304 · Cryptography</span>
              <span className={`text-base font-bold ${pct >= 75 ? 'text-terminalGreen' : 'text-amber-300'}`}>
                {pct}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all ${pct >= 75 ? 'bg-terminalGreen' : 'bg-amber-400'}`}
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
            <div className="text-[10px] text-muted">
              {pct >= 75
                ? `Safe margin: ${safeToBunk} class${safeToBunk === 1 ? '' : 'es'} skippable (75% target)`
                : `Attend next ${neededFor75} class${neededFor75 === 1 ? '' : 'es'} to hit 75%`}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  setAttended((v) => v + 1);
                  setTotal((v) => v + 1);
                }}
                className="rounded-md border border-terminalGreen/40 bg-terminalGreen/15 py-1 text-terminalGreen hover:bg-terminalGreen/25"
              >
                + Attended ({attended})
              </button>
              <button
                type="button"
                onClick={() => setTotal((v) => v + 1)}
                className="rounded-md border border-slate-400/25 bg-terminal py-1 text-ink hover:border-electric/40"
              >
                + Bunked ({total - attended})
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2.5 space-y-2 rounded-xl border border-slate-400/15 bg-space/80 p-2.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-muted">
                <IndianRupee className="h-3 w-3 text-electric" />
                BigDecimal Splitter
              </span>
              <span className="text-terminalGreen">{formatInr(amountPaise)}</span>
            </div>
            <div className="flex items-center justify-between gap-1 text-[10px]">
              <button
                type="button"
                onClick={() => setAmountPaise((v) => Math.max(10000, v - 5000))}
                className="rounded border border-slate-400/25 px-2 py-0.5 hover:border-electric/50"
              >
                -₹50
              </button>
              <span className="text-ink">{members} peers</span>
              <button
                type="button"
                onClick={() => setAmountPaise((v) => v + 5000)}
                className="rounded border border-slate-400/25 px-2 py-0.5 hover:border-electric/50"
              >
                +₹50
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-terminal p-2 text-[10px]">
              <span className="text-muted">Per UPI share</span>
              <span className="font-semibold text-electric">{formatInr(perPersonPaise)}</span>
            </div>
            <div className="flex items-center justify-between text-[9px] text-muted">
              <span>Remainder: {formatInr(remainderPaise)}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setMembers((m) => Math.max(2, m - 1))}
                  className="rounded border border-slate-400/25 px-1.5 py-0.5 text-ink"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setMembers((m) => Math.min(8, m + 1))}
                  className="rounded border border-slate-400/25 px-1.5 py-0.5 text-ink"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom utility chips */}
      <div className="grid grid-cols-3 gap-1 border-t border-slate-400/15 pt-2 text-[9px] text-muted">
        <span className="flex items-center justify-center gap-1 rounded bg-space/80 py-1">
          <Calendar className="h-2.5 w-2.5 text-electric" />
          Timetable
        </span>
        <span className="flex items-center justify-center gap-1 rounded bg-space/80 py-1">
          <ScanLine className="h-2.5 w-2.5 text-terminalGreen" />
          ML Scan
        </span>
        <span className="flex items-center justify-center gap-1 rounded bg-space/80 py-1">
          <FileText className="h-2.5 w-2.5 text-indigo-300" />
          PDF Gen
        </span>
      </div>
    </div>
  );
}

function AfragaMock() {
  const [genre, setGenre] = useState('All');
  const [dockTab, setDockTab] = useState('Library');
  const [saved, setSaved] = useState(() => new Set(['m1', 'm3']));

  const filtered = genre === 'All' ? MANGA_ITEMS : MANGA_ITEMS.filter((item) => item.genre === genre);

  const toggleSave = (id) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="relative flex h-full flex-col justify-between bg-[#07090F] p-3 text-ink">
      <div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold tracking-wide text-indigo-300">AFRAGA // {dockTab.toUpperCase()}</span>
          <Search className="h-3 w-3 text-muted" />
        </div>

        {/* Extension source filters */}
        <div className="mt-2 flex gap-1 overflow-x-auto text-[9px]">
          {['All', 'Sci-Fi', 'Action', 'Slice'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setGenre(tag)}
              className={`rounded-full border px-2 py-0.5 transition ${
                genre === tag
                  ? 'border-indigo-400/60 bg-indigo-500/25 text-ink'
                  : 'border-slate-400/20 bg-slate-900/80 text-muted hover:text-ink'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Dark manga grid */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {filtered.map((item) => {
            const isBookmarked = saved.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleSave(item.id)}
                className={`group relative flex h-24 flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-br ${item.palette} p-2 text-left transition hover:border-indigo-300/50`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-black/45 px-1.5 py-0.5 text-[8px] text-indigo-200">
                    {item.source}
                  </span>
                  <Bookmark
                    className={`h-3 w-3 ${isBookmarked ? 'fill-electric text-electric' : 'text-white/50'}`}
                  />
                </div>
                <div>
                  <div className="text-[10px] font-semibold leading-tight text-white">{item.title}</div>
                  <div className="text-[8px] text-slate-300">{item.genre}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating glassmorphic dock */}
      <div className="mx-auto mb-0.5 flex w-full items-center justify-around rounded-full border border-white/15 bg-white/10 px-2 py-1.5 backdrop-blur-md">
        {[
          { id: 'Library', icon: Layers },
          { id: 'Browse', icon: Compass },
          { id: 'Profile', icon: User },
        ].map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setDockTab(id)}
            className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] transition ${
              dockTab === id ? 'bg-electric/25 text-electric' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="h-3 w-3" />
            <span>{id}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AfrazKolkataMock() {
  const [selectedRelease, setSelectedRelease] = useState('v1.2-apk');
  const [offlineMode, setOfflineMode] = useState(true);

  const releases = [
    { tag: 'v1.2-apk', label: 'Current APK build · Kotlin UI polish' },
    { tag: 'v1.1-apk', label: 'Utility modules & local caching' },
    { tag: 'v1.0-apk', label: 'Initial native Android release' },
  ];

  return (
    <div className="flex h-full flex-col justify-between bg-[#0A101B] p-3 text-ink">
      <div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-terminalGreen">Afraz Kolkata</span>
          <span className="rounded border border-slate-400/25 px-1.5 py-0.5 text-[8px] text-muted">
            NATIVE APK
          </span>
        </div>

        <div className="mt-2.5 rounded-xl border border-terminalGreen/30 bg-terminalGreen/10 p-2.5">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-terminalGreen" />
            <div>
              <div className="text-[11px] font-semibold text-ink">APK Release Pipeline</div>
              <div className="text-[9px] text-muted">Iterative Kotlin utility builds</div>
            </div>
          </div>
        </div>

        <div className="mt-2.5 space-y-1.5">
          {releases.map((rel) => (
            <button
              key={rel.tag}
              type="button"
              onClick={() => setSelectedRelease(rel.tag)}
              className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[10px] transition ${
                selectedRelease === rel.tag
                  ? 'border-electric/50 bg-electric/15 text-ink'
                  : 'border-slate-400/15 bg-space/70 text-muted hover:text-ink'
              }`}
            >
              <div>
                <div className="font-semibold text-electric">{rel.tag}</div>
                <div className="text-[9px] text-muted">{rel.label}</div>
              </div>
              <CheckCircle2
                className={`h-3.5 w-3.5 ${selectedRelease === rel.tag ? 'text-terminalGreen' : 'text-slate-600'}`}
              />
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOfflineMode((v) => !v)}
        className="flex items-center justify-between rounded-lg border border-slate-400/20 bg-space/90 px-2.5 py-2 text-[10px]"
      >
        <span className="text-muted">Offline local utility cache</span>
        <span className={offlineMode ? 'text-terminalGreen' : 'text-amber-300'}>
          {offlineMode ? 'ENABLED' : 'PAUSED'}
        </span>
      </button>
    </div>
  );
}

function StarryOpeningBook({ project }) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeNode, setActiveNode] = useState(CONSTELLATION_NODES[0].id);

  const selectedNode =
    CONSTELLATION_NODES.find((node) => node.id === activeNode) ?? CONSTELLATION_NODES[0];

  if (project?.screenshot) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-xl border border-purple-300/25 bg-[#0e0b1f] p-3">
        <img
          src={project.screenshot}
          alt={project.title}
          className="max-h-full max-w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border border-purple-300/25 bg-gradient-to-br from-[#191136] via-[#110c27] to-[#080914] p-4">
      {/* Starry backdrop */}
      {STAR_COORDS.map((star, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="pointer-events-none absolute animate-pulse rounded-full bg-white/80"
          style={{ top: star.top, left: star.left, width: star.size, height: star.size }}
        />
      ))}

      {/* Top header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-purple-100">
          <Sparkles className="h-3.5 w-3.5 text-purple-300" />
          <span>STARRY DRAFTING STAGE</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-purple-300/40 bg-purple-400/15 px-2.5 py-1 text-[10px] text-purple-100 transition hover:bg-purple-400/25"
        >
          <BookOpen className="h-3 w-3" />
          {isOpen ? 'Close 3D Book' : 'Open 3D Book'}
        </button>
      </div>

      {/* Interactive 3D opening book */}
      <div
        className="relative z-10 my-2 flex flex-1 items-center justify-center"
        style={{ perspective: '1000px' }}
      >
        <div className="relative grid h-full max-h-[250px] w-full max-w-[540px] grid-cols-1 gap-2 sm:grid-cols-2">
          {/* Left cover / Vision board */}
          <div
            className="flex flex-col justify-between rounded-l-xl rounded-r-md border border-purple-200/30 bg-gradient-to-br from-purple-950/90 to-slate-950/95 p-3 shadow-xl transition-transform duration-500"
            style={{
              transformOrigin: 'right center',
              transform: isOpen ? 'rotateY(6deg)' : 'rotateY(22deg) scale(0.97)',
            }}
          >
            <div>
              <div className="text-[10px] tracking-[0.14em] text-purple-300">
                {isOpen ? 'PAGE I · VISION BOARD' : 'COVER · LOCKED DRAFT'}
              </div>
              <div className="mt-1 font-sans text-sm font-semibold text-white">
                {isOpen ? 'Character Vision Cards' : project.title}
              </div>
              {isOpen ? (
                <div className="mt-2 space-y-1.5 text-[10px]">
                  <div className="rounded-lg border border-purple-300/20 bg-white/5 p-2">
                    <div className="font-semibold text-purple-100">Lyra · Signal Cartographer</div>
                    <div className="text-purple-200/75">Motif: Starlight ink &amp; cipher compass</div>
                  </div>
                  <div className="rounded-lg border border-purple-300/20 bg-white/5 p-2">
                    <div className="font-semibold text-purple-100">Kael · Chronos Keeper</div>
                    <div className="text-purple-200/75">Motif: Fractured glass &amp; quiet archive</div>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-purple-200/80">
                  Click &ldquo;Open 3D Book&rdquo; to unfold the character vision board and plot constellation.
                </p>
              )}
            </div>
            <div className="text-[9px] text-purple-300/70">Multi-user drafting workspace</div>
          </div>

          {/* Right page / Plot constellation */}
          <div
            className="flex flex-col justify-between rounded-r-xl rounded-l-md border border-white/25 bg-white/[0.95] p-3 text-slate-900 shadow-xl transition-transform duration-500"
            style={{
              transformOrigin: 'left center',
              transform: isOpen ? 'rotateY(-6deg)' : 'rotateY(-28deg) scale(0.95)',
              opacity: isOpen ? 1 : 0.45,
            }}
          >
            <div className="flex items-center justify-between text-[10px] font-semibold text-indigo-950">
              <span>PAGE II · PLOT CONSTELLATION</span>
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] text-indigo-700">
                Interactive
              </span>
            </div>

            {/* Interactive SVG constellation */}
            <svg viewBox="0 0 100 90" className="my-1 h-28 w-full rounded-lg bg-indigo-950 p-1">
              {CONSTELLATION_EDGES.map(([fromId, toId]) => {
                const from = CONSTELLATION_NODES.find((n) => n.id === fromId);
                const to = CONSTELLATION_NODES.find((n) => n.id === toId);
                if (!from || !to) return null;
                const isConnected = fromId === activeNode || toId === activeNode;
                return (
                  <line
                    key={`${fromId}-${toId}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isConnected ? '#C084FC' : '#6366F1'}
                    strokeOpacity={isConnected ? 0.95 : 0.45}
                    strokeWidth={isConnected ? 1.4 : 0.8}
                  />
                );
              })}
              {CONSTELLATION_NODES.map((node) => {
                const selected = node.id === activeNode;
                return (
                  <g
                    key={node.id}
                    onClick={() => setActiveNode(node.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={selected ? 5.5 : 3.6}
                      fill={selected ? '#F8FAFC' : '#C084FC'}
                    />
                    <text
                      x={node.x}
                      y={node.y - 7}
                      textAnchor="middle"
                      fill="#E9D5FF"
                      fontSize="5.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="rounded border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] text-indigo-950">
              <span className="font-semibold">{selectedNode.label}:</span> {selectedNode.arc}
            </div>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="relative z-10 flex items-center justify-between text-[10px] text-purple-200/75">
        <span>Click constellation stars to inspect plot links</span>
        <span>Purple &amp; White Starry Theme</span>
      </div>
    </div>
  );
}

/**
 * Service runtime switcher for the 85%–94% scroll act.
 */
export default function RuntimeSwitcher({
  progress: progressProp,
  projects: projectsProp = defaultProjects,
  activeService: activeServiceProp,
  onServiceChange,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const [internalService, setInternalService] = useState('android-runtime.service');
  const activeService = activeServiceProp ?? internalService;
  const [androidIndex, setAndroidIndex] = useState(0);

  const sourceProjects = projectsProp ?? defaultProjects;
  const androidProjects = useMemo(
    () =>
      ANDROID_IDS.map((id) => sourceProjects.find((p) => p.id === id)).filter(Boolean),
    [sourceProjects],
  );
  const webProject = useMemo(
    () => sourceProjects.find((p) => p.id === 'story-drafting') ?? defaultProjects[0],
    [sourceProjects],
  );

  if (progress < 0.85 || progress >= 0.94) return null;

  const currentAndroid = androidProjects[androidIndex] ?? androidProjects[0];
  const changeService = (serviceName) => {
    setInternalService(serviceName);
    onServiceChange?.(serviceName);
  };

  const renderAndroidMock = (project) => {
    if (!project) return null;
    if (project.screenshot) {
      return (
        <img
          src={project.screenshot}
          alt={project.title}
          className="h-full w-full object-cover"
        />
      );
    }
    if (project.id === 'campusos') return <CampusOSMock />;
    if (project.id === 'afraga') return <AfragaMock />;
    return <AfrazKolkataMock />;
  };

  return (
    <div
      aria-label="Runtime switcher"
      className="flex h-full w-full flex-col overflow-hidden bg-terminal font-mono text-ink"
    >
      {/* Service tab header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-space/85 px-3 py-2 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {['android-runtime.service', 'web-deployments.service'].map((serviceName) => {
            const active = activeService === serviceName;
            return (
              <button
                key={serviceName}
                type="button"
                onClick={() => changeService(serviceName)}
                className={`rounded-md border px-2.5 py-1 text-[10px] transition sm:text-[11px] ${
                  active
                    ? 'border-electric/60 bg-electric/15 text-electric'
                    : 'border-slate-400/20 bg-terminal text-muted hover:text-ink'
                }`}
              >
                {serviceName}
              </button>
            );
          })}
        </div>
        <span className="hidden items-center gap-1.5 text-[10px] text-terminalGreen sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-terminalGreen" />
          active (running)
        </span>
      </div>

      {/* Active service body */}
      <div key={activeService} className="animate-runtime-swap min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
        {activeService === 'android-runtime.service' ? (
          <div className="grid h-full grid-cols-1 items-center gap-4 md:grid-cols-[1.1fr_1fr]">
            {/* Left project description & carousel controls */}
            <div className="flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-electric">
                  <Smartphone className="h-3.5 w-3.5" />
                  ANDROID EMULATOR // {androidIndex + 1} OF {androidProjects.length}
                </div>

                <h2 className="mt-1.5 font-sans text-lg font-semibold text-ink sm:text-xl">
                  {currentAndroid?.title}
                </h2>

                <p className="mt-1.5 font-sans text-xs leading-relaxed text-muted sm:text-[13px]">
                  {currentAndroid?.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {currentAndroid?.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-slate-400/20 bg-space/80 px-2 py-0.5 text-[10px] text-ink/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Carousel navigation */}
              <div className="space-y-2 border-t border-slate-400/15 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {androidProjects.map((proj, idx) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setAndroidIndex(idx)}
                      className={`rounded-md border px-2.5 py-1 text-[10px] transition ${
                        idx === androidIndex
                          ? 'border-terminalGreen/50 bg-terminalGreen/15 text-terminalGreen'
                          : 'border-slate-400/20 bg-space/60 text-muted hover:text-ink'
                      }`}
                    >
                      {proj.title}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous Android preview"
                    onClick={() =>
                      setAndroidIndex((idx) => (idx - 1 + androidProjects.length) % androidProjects.length)
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-slate-400/25 bg-space px-2.5 py-1 text-[10px] text-ink hover:border-electric/50"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    aria-label="Next Android preview"
                    onClick={() => setAndroidIndex((idx) => (idx + 1) % androidProjects.length)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-400/25 bg-space px-2.5 py-1 text-[10px] text-ink hover:border-electric/50"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right interactive phone bezel */}
            <div className="flex items-center justify-center">
              <div className="relative h-[280px] w-[195px] overflow-hidden rounded-[26px] border-[3px] border-slate-500/45 bg-space p-1.5 shadow-[0_0_30px_rgba(56,189,248,0.12)] sm:h-[310px] sm:w-[215px]">
                <div className="mx-auto mb-1 h-1.5 w-10 rounded-full bg-slate-700" aria-hidden="true" />
                <div className="h-[calc(100%-10px)] w-full overflow-hidden rounded-[18px] border border-slate-400/15">
                  {renderAndroidMock(currentAndroid)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-[0.8fr_1.4fr]">
            <div className="flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[10px] tracking-[0.14em] text-purple-300">
                  WEB DEPLOYMENT // VERCEL + SUPABASE
                </div>
                <h2 className="mt-1.5 font-sans text-lg font-semibold text-ink sm:text-xl">
                  {webProject.title}
                </h2>
                <p className="mt-1.5 font-sans text-xs leading-relaxed text-muted sm:text-[13px]">
                  {webProject.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {webProject.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-purple-300/25 bg-purple-950/40 px-2 py-0.5 text-[10px] text-purple-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-400/15 bg-space/70 p-2.5 text-[10px] text-muted">
                Interactive 3D opening-book preview rendered natively in React &amp; Tailwind CSS.
              </div>
            </div>

            <StarryOpeningBook project={webProject} />
          </div>
        )}
      </div>
    </div>
  );
}
