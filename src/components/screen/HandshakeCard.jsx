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
  isActive = true,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;

  const [copiedId, setCopiedId] = useState(null);
  const [liveNotice, setLiveNotice] = useState('');
  const copyTimerRef = useRef(null);

  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitStatus, setSubmitStatus] = useState('idle');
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

  const mailSubject = encodeURIComponent(`Portfolio Handshake — ${config.name}`);
  const gmailComposeUrl = emailConfigured
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(config.email)}&su=${mailSubject}`
    : `https://mail.google.com/mail/?view=cm&fs=1&su=${mailSubject}`;
  const mailtoUrl = emailConfigured ? `mailto:${config.email}?subject=${mailSubject}` : undefined;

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
      className={`flex h-full w-full flex-col overflow-hidden bg-[#0a1428]/60 font-mono text-slate-100 backdrop-blur-2xl ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* SSH/PGP Handshake Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a1428]/80 px-3 py-2 text-[10px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-5 sm:text-[11px]">
        <div className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
          <span className="tracking-wide text-slate-100">
            ESTABLISHING SECURE CHANNEL WITH AFRAZ AHAMED...{' '}
            <span className="font-semibold text-[#22d3ee]">[VERIFIED]</span>
          </span>
        </div>
        <span className="hidden items-center gap-1 rounded-full border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-2.5 py-0.5 text-[10px] text-[#38bdf8] lg:inline-flex">
          <ShieldCheck className="h-3 w-3" />
          SSH // PGP TERMINAL
        </span>
      </div>

      {/* Live status announcer for clipboard & form */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveNotice}
      </div>

      {/* Centerpiece Encrypted Handshake Body — border shimmer always expands to enclose full height */}
      <div className="min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-4">
        <div className="animate-glass-shimmer mx-auto w-full max-w-6xl rounded-2xl bg-gradient-to-r from-[#38bdf8]/30 via-[#22d3ee]/25 to-[#a855f7]/30 p-[1px] shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
          <div className="grid w-full grid-cols-1 gap-3 rounded-2xl bg-[#0a1428]/90 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] sm:p-3.5 md:grid-cols-[1.05fr_1fr] md:gap-4">
            {/* Left column: Identity, Direct Mail & Social Channels */}
            <section
              aria-label="Verified identity and contact channels"
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-white/10 bg-[#071022]/85 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#38bdf8]">
                  <span>IDENTITY BLOCK</span>
                  <span className="text-[#22d3ee]">HOST: AFRAZ.SYS</span>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="font-sans text-sm font-semibold text-white sm:text-base">
                    {config.name}
                  </div>
                  <div className="mt-0.5 text-[10.5px] leading-snug text-slate-300">{config.education}</div>
                  <div className="mt-0.5 text-[10.5px] text-[#38bdf8]">{config.location}</div>
                </div>

                {/* Direct Email Channel + ₹0 Gmail Compose & mailto */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[9.5px] tracking-[0.12em] text-slate-400">
                    <span>DIRECT MAIL CHANNEL</span>
                    {copiedId === 'email' && (
                      <span className="rounded border border-[#22d3ee]/45 bg-[#22d3ee]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#22d3ee]">
                        COPIED
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#060d1c] px-2.5 py-1.5">
                    <div className="flex min-w-0 items-center gap-2 text-[10.5px]">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                      {emailConfigured ? (
                        <a
                          href={mailtoUrl}
                          className="truncate text-white underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-[#22d3ee]"
                        >
                          {config.email}
                        </a>
                      ) : (
                        <span className="truncate text-slate-300">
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
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] transition ${
                        !emailConfigured
                          ? 'cursor-not-allowed border-white/10 text-slate-500'
                          : copiedId === 'email'
                            ? 'border-[#22d3ee]/60 bg-[#22d3ee]/15 text-[#22d3ee]'
                            : 'border-white/15 bg-white/[0.04] text-slate-100 hover:border-[#38bdf8]/60 hover:text-[#38bdf8]'
                      }`}
                    >
                      {copiedId === 'email' ? (
                        <>
                          <Check className="h-3 w-3" />
                          COPIED
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  {/* ₹0 Gmail Compose & mailto: actions */}
                  <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <a
                      href={gmailComposeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#38bdf8]/45 bg-[#38bdf8]/15 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition hover:border-[#22d3ee] hover:bg-[#38bdf8]/25"
                    >
                      <Mail className="h-3 w-3 text-[#22d3ee]" />
                      <span>₹0 Gmail Compose</span>
                      <ArrowUpRight className="h-3 w-3 text-[#38bdf8]" />
                    </a>

                    {emailConfigured ? (
                      <a
                        href={mailtoUrl}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-medium text-slate-100 transition hover:border-[#38bdf8]/50 hover:text-white"
                      >
                        <Send className="h-3 w-3 text-[#38bdf8]" />
                        <span>Open Mail (mailto:)</span>
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        title="Set PROFILE_CONFIG.email in src/data/portfolioData.js to activate mailto:"
                        className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[10px] text-slate-400"
                      >
                        <Send className="h-3 w-3" />
                        <span>mailto: (Set Email)</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Crisp Social Profile Channels */}
                <div>
                  <div className="mb-1 text-[9.5px] tracking-[0.12em] text-slate-400">
                    EXTERNAL PROFILE LINKS
                  </div>
                  <div className="space-y-1">
                    {SOCIAL_CHANNELS.map(({ key, label }) => {
                      const href = socials[key];
                      if (!href) return null;
                      const isCopied = copiedId === key;
                      const displayHost = href.replace(/^https?:\/\//i, '');

                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#060d1c] px-2.5 py-1 text-[10.5px] transition hover:border-[#38bdf8]/40"
                        >
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-w-0 items-center gap-1.5 truncate text-white transition hover:text-[#22d3ee]"
                          >
                            <span className="shrink-0 text-[#22d3ee]">$</span>
                            <span className="shrink-0 font-semibold text-[#38bdf8]">{label}:</span>
                            <span className="truncate text-slate-300">{displayHost}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0 text-[#38bdf8]" />
                          </a>

                          <button
                            type="button"
                            aria-label={`Copy ${label} profile URL`}
                            onClick={() => handleCopy(key, `${label} link`, href)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 text-[9.5px] transition ${
                              isCopied
                                ? 'border-[#22d3ee]/60 bg-[#22d3ee]/15 text-[#22d3ee]'
                                : 'border-white/15 bg-white/[0.04] text-slate-200 hover:border-[#38bdf8]/60 hover:text-[#38bdf8]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-2.5 w-2.5" />
                                COPIED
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
                <div className="rounded-lg border border-[#22d3ee]/35 bg-[#22d3ee]/10 px-2.5 py-1 text-[10px] text-[#22d3ee]">
                  {liveNotice}
                </div>
              )}
            </section>

            {/* Right column: Web3Forms Message Dispatch */}
            <section
              aria-label="Encrypted message dispatch form"
              className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#071022]/85 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.12em] text-[#38bdf8]">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">CONTACT MESSAGE // SEND TO EMAIL</span>
                  </span>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded border px-1.5 py-0.5 text-[9px] ${
                      web3KeyConfigured
                        ? 'border-[#22d3ee]/40 bg-[#22d3ee]/10 text-[#22d3ee]'
                        : 'border-amber-400/35 bg-amber-400/10 text-amber-200'
                    }`}
                  >
                    {web3KeyConfigured ? 'KEY READY' : 'KEY PENDING'}
                  </span>
                </div>

                {!web3KeyConfigured && (
                  <div
                    role="alert"
                    className="mt-2 flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-[10px] leading-snug text-amber-100"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>
                      Add a free Web3Forms key to{' '}
                      <code className="text-[#38bdf8]">PROFILE_CONFIG.web3formsAccessKey</code> in{' '}
                      <code className="text-[#38bdf8]">portfolioData.js</code> to enable sending.
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-2 space-y-2" noValidate>
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="handshake-botcheck">Leave this field empty</label>
                    <input id="handshake-botcheck" name="botcheck" type="text" tabIndex={-1} autoComplete="off" />
                  </div>
                  <div>
                    <label htmlFor="handshake-name" className="block text-[9.5px] text-slate-400">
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
                      className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#060d1c] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="handshake-email" className="block text-[9.5px] text-slate-400">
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
                      className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#060d1c] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="handshake-message" className="block text-[9.5px] text-slate-400">
                      PAYLOAD_MESSAGE
                    </label>
                    <textarea
                      id="handshake-message"
                      name="message"
                      rows={2}
                      required
                      value={formState.message}
                      onChange={(e) => setFormState((prev) => ({ ...prev, message: e.target.value }))}
                      placeholder="Project inquiry, collaboration, or security discussion..."
                      className="mt-0.5 w-full resize-none rounded-lg border border-white/10 bg-[#060d1c] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!web3KeyConfigured || submitStatus === 'submitting'}
                    aria-busy={submitStatus === 'submitting'}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-medium transition ${
                      !web3KeyConfigured
                        ? 'cursor-not-allowed border-white/15 bg-white/[0.04] text-slate-400'
                        : submitStatus === 'submitting'
                          ? 'cursor-wait border-[#38bdf8]/40 bg-[#38bdf8]/15 text-[#38bdf8]'
                          : 'border-[#22d3ee]/55 bg-gradient-to-r from-[#38bdf8]/20 to-[#22d3ee]/20 text-white hover:border-[#22d3ee] hover:from-[#38bdf8]/30 hover:to-[#22d3ee]/30'
                    }`}
                  >
                    <Send className="h-3.5 w-3.5 text-[#22d3ee]" />
                    {!web3KeyConfigured
                      ? 'CONFIGURE WEB3FORMS KEY TO SEND'
                      : submitStatus === 'submitting'
                        ? 'TRANSMITTING PAYLOAD...'
                        : 'TRANSMIT HANDSHAKE MESSAGE'}
                  </button>
                </form>
              </div>

              {/* Accessible form status output */}
              {submitStatus !== 'idle' && (
                <div role="status" aria-live="polite" className="text-[10px]">
                  {submitStatus === 'success' && (
                    <div className="rounded-lg border border-[#22d3ee]/45 bg-[#22d3ee]/15 px-2.5 py-1.5 text-[#22d3ee]">
                      [TRANSMISSION_OK] {submitMessage}
                    </div>
                  )}
                  {submitStatus === 'error' && (
                    <div className="rounded-lg border border-rose-400/45 bg-rose-500/10 px-2.5 py-1.5 text-rose-300">
                      [TRANSMISSION_FAILED] {submitMessage}
                    </div>
                  )}
                  {submitStatus === 'submitting' && (
                    <div className="rounded-lg border border-[#38bdf8]/40 bg-[#38bdf8]/10 px-2.5 py-1.5 text-[#38bdf8]">
                      {submitMessage}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
