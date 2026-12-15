import { useMemo, useState } from 'react';
import { ArrowUp, Terminal, Trash2 } from 'lucide-react';
import { useScrollContext } from '../../context/ScrollContext.jsx';

const SHORTCUTS = [
  { label: 'help', view: 'boot', target: 0.74, message: 'Available commands: help · ls projects · git log · certs · stats · contact · clear' },
  { label: 'ls projects', view: 'runtime', target: 0.895, service: 'android-runtime.service', message: 'Opening the Android project previews.' },
  { label: 'git log', view: 'git', target: 0.80, message: 'Opening the five-project release graph.' },
  { label: 'certs', view: 'git', target: 0.80, message: 'Opening the cybersecurity and Linux lab release.' },
  { label: 'stats', view: 'git', target: 0.80, message: 'Opening GitHub, LeetCode, and Codeforces telemetry.' },
  { label: 'contact', view: 'handshake', target: 0.98, message: 'Opening the secure contact channel.' },
];

const COMMANDS = new Map(SHORTCUTS.map((item) => [item.label, item]));

/** Persistent command dock for the AFRAZ.SYS screen sequence. */
export default function InteractivePrompt({
  progress: progressProp,
  scrollToProgress: scrollProp,
  onRuntimeServiceChange,
  onViewChange,
  forceVisible = false,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const scrollToProgress = scrollProp ?? context.scrollToProgress;
  const [command, setCommand] = useState('');
  const [notice, setNotice] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const commandList = useMemo(() => SHORTCUTS.map((item) => item.label), []);

  if (!forceVisible && progress < 0.6) return null;

  const execute = (rawCommand) => {
    const normalized = rawCommand.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized) return;
    if (normalized === 'clear') {
      setCommandHistory([]);
      setNotice('Terminal history cleared.');
      setCommand('');
      return;
    }

    const route = COMMANDS.get(normalized);
    if (!route) {
      setCommandHistory((current) => [...current, `$ ${rawCommand}`, `Command not found: ${normalized}. Type help for shortcuts.`].slice(-4));
      setNotice(`Unknown command: ${normalized}`);
      setCommand('');
      return;
    }

    setCommandHistory((current) => [...current, `$ ${rawCommand}`, route.message].slice(-4));
    setNotice(route.message);
    if (route.service) onRuntimeServiceChange?.(route.service);
    if (route.view) onViewChange?.(route.view);
    if (typeof route.target === 'number') scrollToProgress(route.target);
    setCommand('');
  };

  return (
    <section
      aria-label="Persistent AFRAZ.SYS command prompt"
      className="pointer-events-auto relative z-30 shrink-0 border-t border-white/10 bg-[#0a1428]/85 px-2.5 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_-10px_28px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:px-4"
    >
      {commandHistory.length > 0 && (
        <div
          className="mb-1 flex max-h-7 items-center justify-between gap-2 overflow-hidden font-mono text-[9px] leading-tight text-slate-400"
          aria-live="polite"
        >
          <span className="truncate">{commandHistory.slice(-2).join('  ·  ')}</span>
          <button
            type="button"
            aria-label="Clear command history"
            onClick={() => {
              setCommandHistory([]);
              setNotice('Terminal history cleared.');
            }}
            className="shrink-0 rounded p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="mb-1.5 flex gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {commandList.map((shortcut) => (
          <button
            key={shortcut}
            type="button"
            onClick={() => execute(shortcut)}
            className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-slate-300 transition hover:border-[#38bdf8]/50 hover:bg-[#38bdf8]/10 hover:text-[#38bdf8] sm:text-[10px]"
          >
            {shortcut}
          </button>
        ))}
        <button
          type="button"
          onClick={() => execute('clear')}
          className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-slate-300 transition hover:border-[#a855f7]/50 hover:text-[#d8b4fe] sm:text-[10px]"
        >
          clear
        </button>
      </div>

      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          execute(command);
        }}
      >
        <Terminal className="hidden h-3.5 w-3.5 shrink-0 text-[#22d3ee] sm:block" aria-hidden="true" />
        <label htmlFor="afraz-prompt-input" className="shrink-0 font-mono text-[9px] text-[#22d3ee] sm:text-[11px]">
          afraz@AFRAZ.SYS:~$
        </label>
        <input
          id="afraz-prompt-input"
          value={command}
          onChange={(event) => setCommand(event.target.value)}
          list="afraz-prompt-commands"
          autoComplete="off"
          spellCheck="false"
          aria-label="Enter an AFRAZ.SYS command"
          aria-describedby="afraz-prompt-status"
          placeholder="type help…"
          className="min-w-0 flex-1 bg-transparent font-mono text-[10px] text-white outline-none placeholder:text-slate-500 sm:text-xs"
        />
        <datalist id="afraz-prompt-commands">
          {commandList.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
        <button
          type="submit"
          aria-label="Run command"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#38bdf8]/45 bg-[#38bdf8]/15 text-[#38bdf8] transition hover:border-[#22d3ee] hover:bg-[#38bdf8]/25 hover:text-[#22d3ee]"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </form>
      <span id="afraz-prompt-status" className="sr-only" role="status" aria-live="polite">
        {notice}
      </span>
    </section>
  );
}
