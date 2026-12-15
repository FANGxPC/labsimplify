import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  HeartHandshake,
  KeyRound,
  LockKeyhole,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  buildPlainReportBrief,
  summarizeReportWithGemini,
  type TrustedSourceLink,
} from '../chat/trustedChat';
import type { LabResult } from '../report/model';

interface PlainReportSummaryProps {
  results: LabResult[];
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  onSelectResult: (result: LabResult) => void;
  onOpenAsk: (prefillQuestion?: string) => void;
}

export function PlainReportSummary({
  results,
  apiKey,
  onApiKeyChange,
  onSelectResult,
  onOpenAsk,
}: PlainReportSummaryProps) {
  const brief = buildPlainReportBrief(results);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [includeValues, setIncludeValues] = useState(true);
  const [geminiSummary, setGeminiSummary] = useState<{ text: string; sources: TrustedSourceLink[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const reportSignature = results.map((r) => `${r.id}:${r.valueText}:${r.confirmed}`).join('|');

  useEffect(() => {
    setGeminiSummary(null);
    setError('');
  }, [reportSignature]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!results.length) return null;

  async function runGeminiSummary() {
    if (!apiKey.trim()) {
      setShowKeyBox(true);
      return;
    }
    setError('');
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const summary = await summarizeReportWithGemini({
        apiKey,
        results,
        includeValues,
        signal: controller.signal,
      });
      setGeminiSummary(summary);
      setShowKeyBox(false);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Could not fetch Gemini summary.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="plain-brief-card" aria-labelledby="plain-brief-title">
      <div className="plain-brief-head">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-rule" /> IN PLAIN ENGLISH · 30-SECOND TAKEAWAY
          </div>
          <h2 id="plain-brief-title">{brief.headline}</h2>
          <p className="plain-brief-reassure">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{brief.reassuringSummary}</span>
          </p>
        </div>

        <div className="plain-brief-actions">
          <button
            type="button"
            className="plain-ai-btn"
            onClick={() => (apiKey.trim() ? void runGeminiSummary() : setShowKeyBox((v) => !v))}
            disabled={loading}
          >
            <Sparkles size={14} aria-hidden="true" />
            {loading
              ? 'Writing plain summary…'
              : apiKey.trim()
                ? geminiSummary
                  ? 'Refresh Gemini AI summary'
                  : 'Simplify whole report with Gemini'
                : 'Connect Gemini AI (free key)'}
          </button>
          <button
            type="button"
            className="plain-ask-btn"
            onClick={() => onOpenAsk('What everyday food, sleep, or daily habits can help my results?')}
          >
            <Bot size={14} aria-hidden="true" /> Ask Q&amp;A
          </button>
          {apiKey.trim() && (
            <button
              type="button"
              className="plain-key-link"
              onClick={() => setShowKeyBox((v) => !v)}
            >
              <KeyRound size={13} aria-hidden="true" /> Key settings
            </button>
          )}
        </div>
      </div>

      {showKeyBox && (
        <div className="gemini-key-panel">
          <div className="gemini-key-top">
            <label htmlFor="overview-gemini-key">
              <LockKeyhole size={13} aria-hidden="true" /> Optional free Google AI Studio Gemini API key (stays in browser memory only)
            </label>
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
              Get a free Gemini key <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
          <div className="gemini-key-row">
            <input
              id="overview-gemini-key"
              type="password"
              placeholder="Paste AIza... key for verified MedlinePlus / NIH Gemini summaries"
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.currentTarget.value)}
            />
            {apiKey.trim() && (
              <button type="button" className="plain-ai-btn" onClick={() => void runGeminiSummary()} disabled={loading}>
                Generate summary
              </button>
            )}
            {apiKey && (
              <button type="button" className="clear-key-btn" onClick={() => { onApiKeyChange(''); setGeminiSummary(null); }}>
                <Trash2 size={13} aria-hidden="true" /> Clear key
              </button>
            )}
          </div>
          <label className="privacy-share-toggle">
            <input
              type="checkbox"
              checked={includeValues}
              onChange={(e) => setIncludeValues(e.currentTarget.checked)}
            />
            <span>Share confirmed numbers &amp; ranges with Gemini for tailored plain-English summaries (uncheck for test names only).</span>
          </label>
        </div>
      )}

      {error && (
        <div className="assistant-error" role="alert">
          <span>{error} Your offline plain-English summary below remains ready anytime.</span>
        </div>
      )}

      {geminiSummary && (
        <div className="gemini-overview-result">
          <div className="gemini-overview-badge">
            <Sparkles size={13} aria-hidden="true" />
            <strong>Gemini Plain-English Summary · Verified Trusted Sources Only</strong>
          </div>
          <p className="gemini-overview-text">{geminiSummary.text}</p>
          {geminiSummary.sources.length > 0 && (
            <div className="chat-sources">
              <span>Sources checked:</span>
              {geminiSummary.sources.map((src) => (
                <a key={src.url} href={src.url} target="_blank" rel="noreferrer">
                  {src.title} <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="plain-brief-grid">
        <div className="plain-brief-col">
          <h3><Sparkles size={15} aria-hidden="true" /> How your results fit together</h3>
          <div className="plain-takeaway-list">
            {brief.keyTakeaways.map((item) => (
              <div className="plain-takeaway-item" key={item.title}>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
                {item.targetResult && (
                  <button
                    type="button"
                    className="plain-jump-link"
                    onClick={() => onSelectResult(item.targetResult!)}
                  >
                    Inspect {item.targetResult.originalLabel} <ArrowRight size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="plain-brief-col">
          <h3><HeartHandshake size={15} aria-hidden="true" /> Helpful everyday habits &amp; when to check in</h3>
          {brief.practicalHabits.length > 0 && (
            <ul className="plain-habit-list">
              {brief.practicalHabits.map((habit) => (
                <li key={habit}>{habit}</li>
              ))}
            </ul>
          )}
          <div className="plain-watch-box">
            <ShieldAlert size={15} aria-hidden="true" />
            <div>
              <strong>Symptoms &amp; when to contact a doctor sooner</strong>
              <p>{brief.watchSigns}</p>
            </div>
          </div>
          <p className="plain-brief-footnote">
            General health education from MedlinePlus (NIH) — never replaces your doctor’s advice.
          </p>
        </div>
      </div>
    </section>
  );
}
