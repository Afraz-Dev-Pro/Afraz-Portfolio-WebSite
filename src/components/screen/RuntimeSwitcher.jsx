import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Globe,
  IndianRupee,
  Layers,
  Lock,
  Package,
  ScanLine,
  Search,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import { PROFILE_CONFIG, projects as defaultProjects } from '../../data/portfolioData.js';

const ANDROID_IDS = ['campusos', 'afraga', 'afraz-kolkata'];

const MANGA_ITEMS = [
  { id: 'm1', title: 'Starlight Circuit', genre: 'Sci-Fi', source: 'Ext-Alpha', palette: 'from-[#38bdf8]/25 via-[#0a1428] to-[#060d1c]' },
  { id: 'm2', title: 'Iron Blade Protocol', genre: 'Action', source: 'Ext-Beta', palette: 'from-[#a855f7]/25 via-[#0a1428] to-[#060d1c]' },
  { id: 'm3', title: 'Midnight Kernel', genre: 'Sci-Fi', source: 'Ext-Alpha', palette: 'from-[#22d3ee]/25 via-[#0a1428] to-[#060d1c]' },
  { id: 'm4', title: 'Monsoon Echoes', genre: 'Slice', source: 'Ext-Gamma', palette: 'from-slate-500/25 via-[#0a1428] to-[#060d1c]' },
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
    <div className="flex h-full flex-col justify-between bg-[#060d1c] p-3 text-slate-100">
      <div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-[#38bdf8]">CampusOS</span>
          <span className="rounded bg-[#22d3ee]/15 px-1.5 py-0.5 text-[9px] text-[#22d3ee]">
            OFFLINE ROOM DB
          </span>
        </div>

        {/* Sub-view switcher */}
        <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#0a1428] p-1 text-[10px]">
          <button
            type="button"
            onClick={() => setSubTab('bunk')}
            className={`rounded-md py-1 font-medium transition ${
              subTab === 'bunk' ? 'bg-[#38bdf8] text-[#0a1428]' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bunk Meter
          </button>
          <button
            type="button"
            onClick={() => setSubTab('upi')}
            className={`rounded-md py-1 font-medium transition ${
              subTab === 'upi' ? 'bg-[#38bdf8] text-[#0a1428]' : 'text-slate-400 hover:text-white'
            }`}
          >
            UPI Split
          </button>
        </div>

        {subTab === 'bunk' ? (
          <div className="mt-2.5 space-y-2 rounded-xl border border-white/10 bg-[#0a1428]/80 p-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] text-slate-400">CS-304 · Cryptography</span>
              <span className={`text-base font-bold ${pct >= 75 ? 'text-[#22d3ee]' : 'text-[#a855f7]'}`}>
                {pct}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full transition-all ${pct >= 75 ? 'bg-[#22d3ee]' : 'bg-[#a855f7]'}`}
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400">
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
                className="rounded-md border border-[#22d3ee]/40 bg-[#22d3ee]/15 py-1 text-[#22d3ee] hover:bg-[#22d3ee]/25"
              >
                + Attended ({attended})
              </button>
              <button
                type="button"
                onClick={() => setTotal((v) => v + 1)}
                className="rounded-md border border-white/15 bg-white/[0.04] py-1 text-slate-200 hover:border-[#38bdf8]/40"
              >
                + Bunked ({total - attended})
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2.5 space-y-2 rounded-xl border border-white/10 bg-[#0a1428]/80 p-2.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-slate-400">
                <IndianRupee className="h-3 w-3 text-[#38bdf8]" />
                BigDecimal Splitter
              </span>
              <span className="text-[#22d3ee]">{formatInr(amountPaise)}</span>
            </div>
            <div className="flex items-center justify-between gap-1 text-[10px]">
              <button
                type="button"
                onClick={() => setAmountPaise((v) => Math.max(10000, v - 5000))}
                className="rounded border border-white/15 px-2 py-0.5 hover:border-[#38bdf8]/50"
              >
                -₹50
              </button>
              <span className="text-white">{members} peers</span>
              <button
                type="button"
                onClick={() => setAmountPaise((v) => v + 5000)}
                className="rounded border border-white/15 px-2 py-0.5 hover:border-[#38bdf8]/50"
              >
                +₹50
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-[#060d1c] p-2 text-[10px]">
              <span className="text-slate-400">Per UPI share</span>
              <span className="font-semibold text-[#38bdf8]">{formatInr(perPersonPaise)}</span>
            </div>
            <div className="flex items-center justify-between text-[9px] text-slate-400">
              <span>Remainder: {formatInr(remainderPaise)}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setMembers((m) => Math.max(2, m - 1))}
                  className="rounded border border-white/15 px-1.5 py-0.5 text-white"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setMembers((m) => Math.min(8, m + 1))}
                  className="rounded border border-white/15 px-1.5 py-0.5 text-white"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom utility chips */}
      <div className="grid grid-cols-3 gap-1 border-t border-white/10 pt-2 text-[9px] text-slate-400">
        <span className="flex items-center justify-center gap-1 rounded bg-[#0a1428]/80 py-1">
          <Calendar className="h-2.5 w-2.5 text-[#38bdf8]" />
          Timetable
        </span>
        <span className="flex items-center justify-center gap-1 rounded bg-[#0a1428]/80 py-1">
          <ScanLine className="h-2.5 w-2.5 text-[#22d3ee]" />
          ML Scan
        </span>
        <span className="flex items-center justify-center gap-1 rounded bg-[#0a1428]/80 py-1">
          <FileText className="h-2.5 w-2.5 text-[#a855f7]" />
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
    <div className="relative flex h-full flex-col justify-between bg-[#060d1c] p-3 text-slate-100">
      <div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold tracking-wide text-white">AFRAGA // {dockTab.toUpperCase()}</span>
          <Search className="h-3 w-3 text-slate-400" />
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
                  ? 'border-[#38bdf8]/60 bg-[#38bdf8]/20 text-white'
                  : 'border-white/10 bg-[#0a1428] text-slate-400 hover:text-white'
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
                className={`group relative flex h-24 flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-br ${item.palette} p-2 text-left transition hover:border-[#38bdf8]/50`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-black/60 px-1.5 py-0.5 text-[8px] text-white/85">
                    {item.source}
                  </span>
                  <Bookmark
                    className={`h-3 w-3 ${isBookmarked ? 'fill-[#22d3ee] text-[#22d3ee]' : 'text-white/50'}`}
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
      <div className="mx-auto mb-0.5 flex w-full items-center justify-around rounded-full border border-white/15 bg-[#0a1428]/80 px-2 py-1.5 backdrop-blur-md">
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
              dockTab === id ? 'bg-[#38bdf8]/25 text-[#38bdf8]' : 'text-slate-300 hover:text-white'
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
    <div className="flex h-full flex-col justify-between bg-[#060d1c] p-3 text-slate-100">
      <div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-[#22d3ee]">Afraz Kolkata</span>
          <span className="rounded border border-white/15 px-1.5 py-0.5 text-[8px] text-slate-400">
            NATIVE APK
          </span>
        </div>

        <div className="mt-2.5 rounded-xl border border-[#22d3ee]/30 bg-[#22d3ee]/10 p-2.5">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[#22d3ee]" />
            <div>
              <div className="text-[11px] font-semibold text-white">APK Release Pipeline</div>
              <div className="text-[9px] text-slate-400">Iterative Kotlin utility builds</div>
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
                  ? 'border-[#38bdf8]/50 bg-[#38bdf8]/15 text-white'
                  : 'border-white/10 bg-[#0a1428]/70 text-slate-400 hover:text-white'
              }`}
            >
              <div>
                <div className="font-semibold text-[#38bdf8]">{rel.tag}</div>
                <div className="text-[9px] text-slate-400">{rel.label}</div>
              </div>
              <CheckCircle2
                className={`h-3.5 w-3.5 ${selectedRelease === rel.tag ? 'text-[#22d3ee]' : 'text-slate-600'}`}
              />
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOfflineMode((v) => !v)}
        className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0a1428]/90 px-2.5 py-2 text-[10px]"
      >
        <span className="text-slate-400">Offline local utility cache</span>
        <span className={offlineMode ? 'text-[#22d3ee]' : 'text-[#a855f7]'}>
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
      <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-[#060d1c] p-3">
        <img
          src={project.screenshot}
          alt={project.title}
          className="max-h-full max-w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br from-[#0f1f3d] via-[#060d1c] to-black p-4">
      {STAR_COORDS.map((star, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="pointer-events-none absolute animate-pulse rounded-full bg-white/80"
          style={{ top: star.top, left: star.left, width: star.size, height: star.size }}
        />
      ))}

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <Sparkles className="h-3.5 w-3.5 text-[#38bdf8]" />
          <span>STARRY DRAFTING STAGE</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] text-white transition hover:bg-white/15"
        >
          <BookOpen className="h-3 w-3" />
          {isOpen ? 'Close 3D Book' : 'Open 3D Book'}
        </button>
      </div>

      <div
        className="relative z-10 my-2 flex flex-1 items-center justify-center"
        style={{ perspective: '1000px' }}
      >
        <div className="relative grid h-full max-h-[250px] w-full max-w-[540px] grid-cols-1 gap-2 sm:grid-cols-2">
          <div
            className="flex flex-col justify-between rounded-l-xl rounded-r-md border border-white/15 bg-gradient-to-br from-[#0a1428] to-black p-3 shadow-xl transition-transform duration-500"
            style={{
              transformOrigin: 'right center',
              transform: isOpen ? 'rotateY(6deg)' : 'rotateY(22deg) scale(0.97)',
            }}
          >
            <div>
              <div className="text-[10px] tracking-[0.14em] text-[#38bdf8]">
                {isOpen ? 'PAGE I · VISION BOARD' : 'COVER · LOCKED DRAFT'}
              </div>
              <div className="mt-1 font-sans text-sm font-semibold text-white">
                {isOpen ? 'Character Vision Cards' : project.title}
              </div>
              {isOpen ? (
                <div className="mt-2 space-y-1.5 text-[10px]">
                  <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                    <div className="font-semibold text-white">Lyra · Signal Cartographer</div>
                    <div className="text-slate-300/75">Motif: Starlight ink &amp; cipher compass</div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                    <div className="font-semibold text-white">Kael · Chronos Keeper</div>
                    <div className="text-slate-300/75">Motif: Fractured glass &amp; quiet archive</div>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-slate-300/80">
                  Click &ldquo;Open 3D Book&rdquo; to unfold the character vision board and plot constellation.
                </p>
              )}
            </div>
            <div className="text-[9px] text-slate-400">Multi-user drafting workspace</div>
          </div>

          <div
            className="flex flex-col justify-between rounded-r-xl rounded-l-md border border-slate-300 bg-slate-100 p-3 text-slate-950 shadow-xl transition-transform duration-500"
            style={{
              transformOrigin: 'left center',
              transform: isOpen ? 'rotateY(-6deg)' : 'rotateY(-28deg) scale(0.95)',
              opacity: isOpen ? 1 : 0.45,
            }}
          >
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-950">
              <span>PAGE II · PLOT CONSTELLATION</span>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] text-slate-800">
                Interactive
              </span>
            </div>

            <svg viewBox="0 0 100 90" className="my-1 h-28 w-full rounded-lg bg-[#060d1c] p-1">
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
                    stroke={isConnected ? '#38bdf8' : '#64748b'}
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
                      fill={selected ? '#22d3ee' : '#94a3b8'}
                    />
                    <text
                      x={node.x}
                      y={node.y - 7}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="5.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="rounded border border-slate-300 bg-white px-2 py-1 text-[10px] text-slate-950">
              <span className="font-semibold">{selectedNode.label}:</span> {selectedNode.arc}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10px] text-slate-300/75">
        <span>Click constellation stars to inspect plot links</span>
        <span>Monochrome Starry Theme</span>
      </div>
    </div>
  );
}

function MacWebFrame({ project }) {
  const [previewMode, setPreviewMode] = useState(project?.liveUrl ? 'live' : 'book');

  if (!project?.liveUrl || previewMode === 'book') {
    return (
      <div className="flex h-[320px] min-h-[290px] w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a1428]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl md:h-full">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a1428]/90 px-3.5 py-2.5 text-[10px]">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-center">
            <div className="flex max-w-[260px] items-center gap-1.5 truncate rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] text-slate-300">
              <Lock className="h-2.5 w-2.5 shrink-0 text-[#22d3ee]" />
              <span className="truncate">
                {project?.liveUrl ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'starry-book.local'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {project?.liveUrl && (
              <button
                type="button"
                onClick={() => setPreviewMode('live')}
                className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-[9px] text-slate-200 transition hover:border-[#38bdf8]/50 hover:text-[#38bdf8]"
              >
                Live Site
              </button>
            )}
            {project?.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-[#38bdf8] underline decoration-[#38bdf8]/35 underline-offset-2 hover:text-[#22d3ee]"
              >
                Open <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
        <div className="min-h-0 flex-1 p-2">
          <StarryOpeningBook project={project} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[340px] min-h-[300px] w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a1428]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl md:h-full">
      {/* macOS-style browser chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a1428]/90 px-3.5 py-2.5 font-mono text-[9px] text-slate-300 sm:text-[10px]">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-center">
          <div className="flex max-w-[260px] items-center gap-1.5 truncate rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-200">
            <Lock className="h-2.5 w-2.5 shrink-0 text-[#22d3ee]" />
            <span className="truncate">{project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode('book')}
            className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-[9px] text-slate-200 transition hover:border-[#a855f7]/50 hover:text-[#d8b4fe]"
          >
            3D Book Stage
          </button>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[#38bdf8] underline decoration-[#38bdf8]/35 underline-offset-2 hover:text-[#22d3ee]"
          >
            Open site <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      <iframe
        title={`${project.title} live website preview`}
        src={project.liveUrl}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-forms allow-scripts allow-same-origin allow-popups"
        className="min-h-0 flex-1 border-0 bg-[#060d1c]"
      />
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
  forceVisible = false,
  isActive = true,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const [internalService, setInternalService] = useState('android-runtime.service');
  const activeService = activeServiceProp ?? internalService;
  const [androidIndex, setAndroidIndex] = useState(0);
  const [screenshotIndex, setScreenshotIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  const sourceProjects = projectsProp ?? defaultProjects;
  const androidProjects = useMemo(
    () => ANDROID_IDS.map((id) => sourceProjects.find((p) => p.id === id)).filter(Boolean),
    [sourceProjects],
  );
  const webProject = useMemo(
    () => sourceProjects.find((p) => p.id === 'story-drafting') ?? defaultProjects[0],
    [sourceProjects],
  );

  if (!forceVisible && (progress < 0.85 || progress >= 0.94)) return null;

  const isWebMode = activeService === 'web-deployments.service';
  const currentAndroid = androidProjects[androidIndex] ?? androidProjects[0];
  const currentScreenshots = currentAndroid?.screenshots?.length
    ? currentAndroid.screenshots
    : currentAndroid?.screenshot
      ? [currentAndroid.screenshot]
      : [];

  const selectAndroidProject = (index) => {
    setAndroidIndex(index);
    setScreenshotIndex(0);
  };

  const changeService = (serviceName) => {
    setInternalService(serviceName);
    onServiceChange?.(serviceName);
  };

  const renderAndroidMock = (project) => {
    if (!project) return null;
    const images = project.screenshots?.length ? project.screenshots : project.screenshot ? [project.screenshot] : [];
    const activeSrc = images.length ? images[screenshotIndex % images.length] : null;
    if (activeSrc && !failedImages[activeSrc]) {
      return (
        <img
          src={activeSrc}
          alt={`${project.title} app screen ${screenshotIndex + 1}`}
          onError={() => setFailedImages((prev) => ({ ...prev, [activeSrc]: true }))}
          className="h-full w-full bg-[#060d1c] object-cover object-center"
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
      className={`flex h-full w-full flex-col overflow-hidden bg-[#0a1428]/60 font-mono text-slate-100 backdrop-blur-2xl ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top Bar with Sliding Pill Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a1428]/80 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-5">
        <div
          role="tablist"
          aria-label="Runtime environment switcher"
          className="relative inline-grid grid-cols-2 rounded-full border border-white/10 bg-[#060d1c]/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {/* Sliding Pill */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full border border-[#38bdf8]/45 bg-gradient-to-r from-[#38bdf8]/25 via-[#22d3ee]/20 to-[#a855f7]/25 shadow-[0_0_16px_rgba(56,189,248,0.22)] transition-transform duration-300 ease-out ${
              isWebMode ? 'translate-x-full' : 'translate-x-0'
            }`}
          />

          <button
            type="button"
            role="tab"
            aria-selected={!isWebMode}
            onClick={() => changeService('android-runtime.service')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider transition-colors sm:px-4 sm:text-[11px] ${
              !isWebMode ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="h-3 w-3 text-[#22d3ee]" />
            <span>ANDROID RUNTIME</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isWebMode}
            onClick={() => changeService('web-deployments.service')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider transition-colors sm:px-4 sm:text-[11px] ${
              isWebMode ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="h-3 w-3 text-[#a855f7]" />
            <span>WEB RUNTIME</span>
          </button>
        </div>

        <span className="hidden items-center gap-1.5 rounded-full border border-[#22d3ee]/30 bg-[#22d3ee]/10 px-2.5 py-0.5 text-[10px] text-[#22d3ee] sm:inline-flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22d3ee] shadow-[0_0_8px_#22d3ee]" />
          active (running)
        </span>
      </div>

      {/* Active service body */}
      <div key={activeService} className="animate-runtime-swap min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
        {!isWebMode ? (
          <div className="grid grid-cols-1 gap-4 md:h-full md:grid-cols-[1.1fr_0.9fr] md:items-center">
            {/* Left project description & carousel controls */}
            <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-white/10 bg-[#0a1428]/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
              <div>
                <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#38bdf8]">
                  <Smartphone className="h-3.5 w-3.5" />
                  ANDROID EMULATOR // {androidIndex + 1} OF {androidProjects.length}
                </div>

                <h2 className="mt-2 font-sans text-lg font-semibold text-white sm:text-xl">
                  {currentAndroid?.title}
                </h2>

                <p className="mt-1.5 font-sans text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                  {currentAndroid?.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {currentAndroid?.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px]">
                  {currentAndroid?.links?.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#38bdf8] underline decoration-[#38bdf8]/35 underline-offset-2 transition hover:text-[#22d3ee]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Carousel navigation */}
              <div className="space-y-2.5 border-t border-white/10 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {androidProjects.map((proj, idx) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => selectAndroidProject(idx)}
                      className={`rounded-lg border px-2.5 py-1 text-[10px] transition ${
                        idx === androidIndex
                          ? 'border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee] shadow-[0_0_14px_rgba(34,211,238,0.16)]'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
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
                      selectAndroidProject((androidIndex - 1 + androidProjects.length) % androidProjects.length)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] text-slate-100 transition hover:border-[#38bdf8]/50 hover:text-[#38bdf8]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    aria-label="Next Android preview"
                    onClick={() => selectAndroidProject((androidIndex + 1) % androidProjects.length)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] text-slate-100 transition hover:border-[#38bdf8]/50 hover:text-[#38bdf8]"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right interactive phone bezel */}
            <div className="flex flex-col items-center justify-center gap-2.5 py-1 md:h-full md:min-h-0 md:py-0">
              <div className="relative mx-auto h-[320px] w-[154px] shrink-0 overflow-hidden rounded-[30px] border-[3px] border-white/20 bg-[#060d1c] p-1.5 shadow-[0_0_40px_rgba(56,189,248,0.14),inset_0_1px_0_rgba(255,255,255,0.25)] sm:h-[360px] sm:w-[174px] md:h-[min(52vh,440px)] md:w-[calc(min(52vh,440px)*0.48)]">
                <div className="mx-auto mb-1.5 h-1.5 w-12 rounded-full bg-white/20" aria-hidden="true" />
                <div className="h-[calc(100%-12px)] w-full overflow-hidden rounded-[22px] border border-white/10">
                  {renderAndroidMock(currentAndroid)}
                </div>
              </div>

              {currentScreenshots.length > 1 && (
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0a1428]/70 px-3 py-1 font-mono text-[9px] text-slate-300 backdrop-blur-md">
                  <button
                    type="button"
                    aria-label="Previous app screenshot"
                    onClick={() =>
                      setScreenshotIndex((index) => (index - 1 + currentScreenshots.length) % currentScreenshots.length)
                    }
                    className="rounded px-1.5 py-0.5 text-slate-200 hover:bg-white/10 hover:text-[#38bdf8]"
                  >
                    ‹
                  </button>
                  <span className="tabular-nums">
                    SCREEN {screenshotIndex + 1} / {currentScreenshots.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next app screenshot"
                    onClick={() => setScreenshotIndex((index) => (index + 1) % currentScreenshots.length)}
                    className="rounded px-1.5 py-0.5 text-slate-200 hover:bg-white/10 hover:text-[#38bdf8]"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-[0.82fr_1.38fr]">
            <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-white/10 bg-[#0a1428]/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
              <div>
                <div className="text-[10px] tracking-[0.14em] text-[#a855f7]">
                  WEB DEPLOYMENT // VERCEL + SUPABASE
                </div>
                <h2 className="mt-2 font-sans text-lg font-semibold text-white sm:text-xl">
                  {webProject.title}
                </h2>
                <p className="mt-1.5 font-sans text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                  {webProject.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {webProject.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px]">
                  {webProject.links?.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#38bdf8] underline decoration-[#38bdf8]/35 underline-offset-2 transition hover:text-[#22d3ee]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                  <a
                    href={PROFILE_CONFIG.previousPortfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 underline decoration-white/25 underline-offset-2 hover:text-white"
                  >
                    Previous portfolio
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-[10px] text-slate-300">
                macOS web preview frame with live Vercel site embedding &amp; native 3D opening-book toggle.
              </div>
            </div>

            <MacWebFrame project={webProject} />
          </div>
        )}
      </div>
    </div>
  );
}
