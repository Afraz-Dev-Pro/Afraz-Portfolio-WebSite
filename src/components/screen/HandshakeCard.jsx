import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  KeyRound,
  Lock,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import { PROFILE_CONFIG } from '../../data/portfolioData.js';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

const SOCIAL_CHANNELS = [
  { key: 'github', label: 'GitHub' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'leetcode', label: 'LeetCode' },
  { key: 'codeforces', label: 'Codeforces' },
];

function isPlaceholderValue(value) {
  return !value || typeof value !== 'string' || value.trim().toUpperCase().startsWith('TODO:');
}

async function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (!ok) throw new Error('Clipboard copy failed');
    return;
  }
  throw new Error('Clipboard unavailable');
}

/**
 * SSH/PGP-inspired encrypted handshake contact card for the 94%–100% scroll act.
 */
export default function HandshakeCard({
  progress: progressProp,
  profileConfig = PROFILE_CONFIG,
  forceVisible = false,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;

  const [copiedId, setCopiedId] = useState(null);
  const [liveNotice, setLiveNotice] = useState('');
  const copyTimerRef = useRef(null);

  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitStatus, setSubmitStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!forceVisible && progress < 0.94) return null;

  const config = profileConfig ?? PROFILE_CONFIG;
  const socials = config.socials ?? {};
  const emailConfigured = !isPlaceholderValue(config.email);
  const web3KeyConfigured = !isPlaceholderValue(config.web3formsAccessKey);

  const handleCopy = async (id, label, value) => {
    if (!value || isPlaceholderValue(value)) return;
    try {
      await copyTextToClipboard(value);
      setCopiedId(id);
      setLiveNotice(`${label} copied to clipboard. [COPIED]`);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2200);
    } catch {
      setCopiedId(null);
      setLiveNotice(`Unable to copy ${label}. Please copy manually.`);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!web3KeyConfigured || submitStatus === 'submitting') return;

    const trimmedName = formState.name.trim();
    const trimmedEmail = formState.email.trim();
    const trimmedMessage = formState.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setSubmitStatus('error');
      setSubmitMessage('All fields (name, email, and message) are required.');
      return;
    }

    const honeypot = event.currentTarget.elements.namedItem('botcheck');
    if (honeypot?.value) return;

    const emailInput = event.currentTarget.elements.namedItem('email');
    if (emailInput && !emailInput.validity.valid) {
      setSubmitStatus('error');
      setSubmitMessage('Enter a valid email address so Afraz can reply.');
      return;
    }

    setSubmitStatus('submitting');
    setSubmitMessage('Sending your message…');

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: config.web3formsAccessKey,
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          botcheck: '',
          subject: `Portfolio Handshake — ${config.name}`,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Submission failed. Please verify your network or try again.');
      }

      setSubmitStatus('success');
      setSubmitMessage('Message transmitted securely. Handshake acknowledged.');
      setFormState({ name: '', email: '', message: '' });
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage(error?.message || 'Unable to transmit message right now.');
    }
  };

  return (
    <div
      aria-label="Secure handshake contact card"
      className="flex h-full w-full flex-col overflow-hidden bg-terminal font-mono text-ink"
    >
      {/* SSH/PGP Handshake Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-400/15 bg-space/90 px-3 py-2 text-[10px] sm:px-5 sm:text-[11px]">
        <div className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 shrink-0 text-terminalGreen" />
          <span className="tracking-wide text-ink">
            ESTABLISHING SECURE CHANNEL WITH AFRAZ AHAMED...{' '}
            <span className="font-semibold text-terminalGreen">[VERIFIED]</span>
          </span>
        </div>
        <span className="hidden items-center gap-1 text-[10px] text-electric lg:inline-flex">
          <ShieldCheck className="h-3 w-3" />
          SSH // PGP TERMINAL
        </span>
      </div>

      {/* Live status announcer for clipboard & form */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveNotice}
      </div>

      {/* Responsive Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 sm:p-5 lg:grid-cols-[1.05fr_1fr] lg:gap-5">
        {/* Left column: Identity & One-Click Copy Channels */}
        <section
          aria-label="Verified identity and contact channels"
          className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-400/20 bg-space/75 p-3.5 sm:p-4"
        >
          <div>
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-electric">
              <span>IDENTITY BLOCK</span>
              <span className="text-terminalGreen">HOST: AFRAZ.SYS</span>
            </div>

            <div className="mt-2 rounded-lg border border-zinc-400/15 bg-terminal/80 p-3">
              <div className="font-sans text-base font-semibold text-ink sm:text-lg">
                {config.name}
              </div>
              <div className="mt-1 text-[11px] text-muted">{config.education}</div>
              <div className="mt-0.5 text-[11px] text-electric">{config.location}</div>
            </div>

            {/* Direct Email Channel */}
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-[10px] tracking-[0.12em] text-muted">
                <span>DIRECT MAIL CHANNEL</span>
                {copiedId === 'email' && (
                  <span className="font-semibold text-terminalGreen">[COPIED]</span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-400/20 bg-terminal px-3 py-2">
                <div className="flex min-w-0 items-center gap-2 text-[11px]">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-electric" />
                  {emailConfigured ? (
                    <a
                      href={`mailto:${config.email}`}
                      className="truncate text-ink underline decoration-electric/40 underline-offset-4 hover:text-electric"
                    >
                      {config.email}
                    </a>
                  ) : (
                    <span className="truncate text-orange-300">
                      Email address not configured yet
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!emailConfigured}
                  aria-label={
                    emailConfigured
                      ? `Copy email address ${config.email}`
                      : 'Copy email address (unavailable until configured)'
                  }
                  onClick={() => handleCopy('email', 'Email address', config.email)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded border px-2 py-1 text-[10px] transition ${
                    !emailConfigured
                      ? 'cursor-not-allowed border-zinc-400/15 text-zinc-500'
                      : copiedId === 'email'
                        ? 'border-terminalGreen/60 bg-terminalGreen/15 text-terminalGreen'
                        : 'border-zinc-400/25 bg-space text-ink hover:border-electric/60 hover:text-electric'
                  }`}
                >
                  {copiedId === 'email' ? (
                    <>
                      <Check className="h-3 w-3" />
                      [COPIED]
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Social Profile Channels */}
            <div className="mt-3">
              <div className="mb-1.5 text-[10px] tracking-[0.12em] text-muted">
                EXTERNAL PROFILE LINKS
              </div>
              <div className="space-y-1.5">
                {SOCIAL_CHANNELS.map(({ key, label }) => {
                  const href = socials[key];
                  if (!href) return null;
                  const isCopied = copiedId === key;
                  const displayHost = href.replace(/^https?:\/\//i, '');

                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-lg border border-zinc-400/15 bg-terminal/70 px-2.5 py-1.5 text-[11px]"
                    >
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1.5 truncate text-ink/90 transition hover:text-electric"
                      >
                        <span className="shrink-0 text-terminalGreen">$</span>
                        <span className="shrink-0 font-semibold text-electric">{label}:</span>
                        <span className="truncate text-muted">{displayHost}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 text-electric/80" />
                      </a>

                      <button
                        type="button"
                        aria-label={`Copy ${label} profile URL`}
                        onClick={() => handleCopy(key, `${label} link`, href)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 text-[10px] transition ${
                          isCopied
                            ? 'border-terminalGreen/60 bg-terminalGreen/15 text-terminalGreen'
                            : 'border-zinc-400/25 bg-space text-ink hover:border-electric/60 hover:text-electric'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-2.5 w-2.5" />
                            [COPIED]
                          </>
                        ) : (
                          <>
                            <Copy className="h-2.5 w-2.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {liveNotice && (
            <div className="rounded border border-terminalGreen/35 bg-terminalGreen/10 px-2.5 py-1.5 text-[10px] text-terminalGreen">
              {liveNotice}
            </div>
          )}
        </section>

        {/* Right column: Web3Forms Message Dispatch */}
        <section
          aria-label="Encrypted message dispatch form"
          className="flex flex-col justify-between rounded-xl border border-zinc-400/20 bg-space/75 p-3.5 sm:p-4"
        >
          <div>
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-electric">
              <span className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" />
                CONTACT MESSAGE // SEND TO EMAIL
              </span>
              <span className={web3KeyConfigured ? 'text-terminalGreen' : 'text-orange-300'}>
                {web3KeyConfigured ? 'KEY READY' : 'KEY PENDING'}
              </span>
            </div>

            {!web3KeyConfigured && (
              <div
                role="alert"
                className="mt-2.5 flex items-start gap-2 rounded-lg border border-orange-400/40 bg-orange-400/10 p-2.5 text-[10px] leading-relaxed text-orange-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-300" />
                <span>
                  This contact form uses Web3Forms to forward messages to the inbox linked to its access key. Create a free key at web3forms.com and add it to{' '}
                  <code className="text-ink">PROFILE_CONFIG.web3formsAccessKey</code> in{' '}
                  <code className="text-ink">src/data/portfolioData.js</code> to turn sending on.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-3 space-y-2.5" noValidate>
              <div className="hidden" aria-hidden="true">
                <label htmlFor="handshake-botcheck">Leave this field empty</label>
                <input id="handshake-botcheck" name="botcheck" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="handshake-name" className="block text-[10px] text-muted">
                  SENDER_NAME
                </label>
                <input
                  id="handshake-name"
                  name="name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Your name or handle"
                  className="mt-1 w-full rounded-md border border-zinc-400/25 bg-terminal px-2.5 py-1.5 text-xs text-ink placeholder:text-zinc-500 focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="handshake-email" className="block text-[10px] text-muted">
                  RETURN_ADDRESS
                </label>
                <input
                  id="handshake-email"
                  name="email"
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="you@domain.com"
                  className="mt-1 w-full rounded-md border border-zinc-400/25 bg-terminal px-2.5 py-1.5 text-xs text-ink placeholder:text-zinc-500 focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="handshake-message" className="block text-[10px] text-muted">
                  PAYLOAD_MESSAGE
                </label>
                <textarea
                  id="handshake-message"
                  name="message"
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState((prev) => ({ ...prev, message: e.target.value }))}
                  placeholder="Project inquiry, collaboration, or security discussion..."
                  className="mt-1 w-full resize-none rounded-md border border-zinc-400/25 bg-terminal px-2.5 py-1.5 text-xs text-ink placeholder:text-zinc-500 focus:border-electric focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!web3KeyConfigured || submitStatus === 'submitting'}
                aria-busy={submitStatus === 'submitting'}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition ${
                  !web3KeyConfigured
                    ? 'cursor-not-allowed border-zinc-400/20 bg-terminal text-zinc-500'
                    : submitStatus === 'submitting'
                      ? 'cursor-wait border-electric/40 bg-electric/15 text-electric'
                      : 'border-terminalGreen/60 bg-terminalGreen/15 text-terminalGreen hover:bg-terminalGreen/25'
                }`}
              >
                <Send className="h-3.5 w-3.5" />
                {!web3KeyConfigured
                  ? 'CONFIGURE WEB3FORMS KEY TO SEND'
                  : submitStatus === 'submitting'
                    ? 'TRANSMITTING PAYLOAD...'
                    : 'TRANSMIT HANDSHAKE MESSAGE'}
              </button>
            </form>
          </div>

          {/* Accessible form status output */}
          <div
            role="status"
            aria-live="polite"
            className="mt-2.5 min-h-[28px] text-[10px]"
          >
            {submitStatus === 'success' && (
              <div className="rounded border border-terminalGreen/45 bg-terminalGreen/15 px-2.5 py-1.5 text-terminalGreen">
                [TRANSMISSION_OK] {submitMessage}
              </div>
            )}
            {submitStatus === 'error' && (
              <div className="rounded border border-rose-400/45 bg-rose-500/10 px-2.5 py-1.5 text-rose-300">
                [TRANSMISSION_FAILED] {submitMessage}
              </div>
            )}
            {submitStatus === 'submitting' && (
              <div className="rounded border border-electric/40 bg-electric/10 px-2.5 py-1.5 text-electric">
                {submitMessage}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
