import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Bot, KeyRound, LockKeyhole, Send, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import type { LabResult } from '../report/model';
import {
  answerLocallyFromTrustedCatalog,
  askGeminiGrounded,
  getCatalogSourcesForResults,
  type ChatMessage,
} from './trustedChat';

interface ReportAssistantProps {
  results: LabResult[];
  activeResult?: LabResult;
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  pendingPrompt?: string | null;
  onPendingPromptHandled?: () => void;
}

const SUGGESTED_PROMPTS = [
  'Explain my whole report in simple words',
  'What everyday food, sleep, or habits can help?',
  'Should I worry, or what symptoms should I watch for?',
  'Explain my selected test simply',
  'How do my glucose and HbA1c connect?',
  'What are the best questions to ask my doctor?',
];

export function ReportAssistant({
  results,
  activeResult,
  apiKey,
  onApiKeyChange,
  pendingPrompt,
  onPendingPromptHandled,
}: ReportAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (!results.length) return [];
    const initial = answerLocallyFromTrustedCatalog('Explain my whole report in simple words', results, activeResult);
    return [
      {
        id: 'welcome-msg',
        role: 'assistant',
        text: initial.text,
        sources: initial.sources,
        mode: 'local',
      },
    ];
  });
  const [input, setInput] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [includeValues, setIncludeValues] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendQuestion = useCallback(
    async (promptText: string) => {
      const trimmed = promptText.trim();
      if (!trimmed || loading) return;
      setError('');
      setInput('');

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
        sources: [],
        mode: apiKey.trim() ? 'gemini-grounded' : 'local',
      };
      setMessages((prev) => [...prev, userMsg]);

      if (!apiKey.trim()) {
        const local = answerLocallyFromTrustedCatalog(trimmed, results, activeResult);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            text: local.text,
            sources: local.sources,
            mode: 'local',
          },
        ]);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);

      try {
        const reply = await askGeminiGrounded({
          apiKey,
          question: trimmed,
          results,
          activeResult,
          includeValues,
          signal: controller.signal,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            text: reply.text,
            sources: reply.sources,
            mode: 'gemini-grounded',
          },
        ]);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Could not reach Gemini API.';
        setError(msg);
        const fallback = answerLocallyFromTrustedCatalog(trimmed, results, activeResult);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-fallback-${Date.now()}`,
            role: 'assistant',
            text: fallback.text,
            sources: fallback.sources,
            mode: 'local',
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [activeResult, apiKey, includeValues, loading, results],
  );

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      const q = pendingPrompt;
      onPendingPromptHandled?.();
      void sendQuestion(q);
    }
  }, [onPendingPromptHandled, pendingPrompt, sendQuestion]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void sendQuestion(input);
  }

  const catalogSources = getCatalogSourcesForResults(results, activeResult);

  return (
    <section className="assistant-section" aria-labelledby="assistant-title">
      <div className="assistant-header">
        <div className="assistant-title-wrap">
          <div className="assistant-badge-icon"><Bot size={18} aria-hidden="true" /></div>
          <div>
            <h2 id="assistant-title">Ask in plain English — trusted sources only</h2>
            <p>
              Get simple, jargon-free answers about what your numbers mean, daily habits, and what to ask your doctor — backed only by MedlinePlus, NIH, CDC, WHO, and Mayo Clinic.
            </p>
          </div>
        </div>
        <div className="assistant-mode-controls">
          <button
            type="button"
            className={`key-toggle-btn ${apiKey.trim() ? 'key-active' : ''}`}
            onClick={() => setShowKeyBox((v) => !v)}
          >
            <KeyRound size={14} aria-hidden="true" />
            {apiKey.trim() ? 'Gemini AI connected' : 'Connect free Gemini API key'}
          </button>
        </div>
      </div>

      {showKeyBox && (
        <div className="gemini-key-panel">
          <div className="gemini-key-top">
            <label htmlFor="gemini-api-key-input">
              <LockKeyhole size={13} aria-hidden="true" /> Free Google AI Studio API Key (stays in browser memory only)
            </label>
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
              Get free Gemini key <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
          <div className="gemini-key-row">
            <input
              id="gemini-api-key-input"
              type="password"
              placeholder="Paste AIza... key to unlock live Gemini Q&A for any test or question"
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.currentTarget.value)}
            />
            {apiKey && (
              <button type="button" className="clear-key-btn" onClick={() => onApiKeyChange('')}>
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
            <span>
              Share confirmed report numbers &amp; ranges with Gemini for tailored plain-language answers (uncheck to send test names only).
            </span>
          </label>
        </div>
      )}

      <div className="assistant-suggestions" role="group" aria-label="Suggested report questions">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button key={prompt} type="button" onClick={() => void sendQuestion(prompt)} disabled={loading}>
            <Sparkles size={12} aria-hidden="true" /> {prompt}
          </button>
        ))}
      </div>

      <div className="assistant-messages" ref={listRef} aria-live="polite">
        {messages.map((msg) => (
          <article key={msg.id} className={`chat-bubble chat-${msg.role}`}>
            <div className="chat-meta">
              <strong>{msg.role === 'user' ? 'You' : msg.mode === 'gemini-grounded' ? 'Gemini AI · Trusted Medical Sources' : 'LabSimplify · Plain MedlinePlus Guide'}</strong>
            </div>
            <p className="chat-text">{msg.text}</p>
            {msg.sources.length > 0 && (
              <div className="chat-sources" aria-label="Verified sources">
                <span>Sources:</span>
                {msg.sources.map((src) => (
                  <a key={src.url} href={src.url} target="_blank" rel="noreferrer">
                    {src.title} <ArrowUpRight size={11} aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
        {loading && (
          <div className="chat-bubble chat-assistant chat-loading" role="status">
            <span className="loading-orbit" />
            <span>Reading MedlinePlus, NIH, and Mayo Clinic via Gemini…</span>
          </div>
        )}
      </div>

      {error && (
        <div className="assistant-error" role="alert">
          <span>{error} Showing verified offline MedlinePlus reference instead.</span>
        </div>
      )}

      <form className="assistant-form" onSubmit={handleSubmit}>
        <label htmlFor="assistant-question-input" className="visually-hidden">Ask any simple question about your lab report</label>
        <input
          id="assistant-question-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.currentTarget.value)}
          placeholder="Ask in plain words (e.g. What can lower my LDL naturally? Why is ALT 64? What is TSH?)"
          disabled={loading}
        />
        <button type="submit" className="primary-button assistant-send-btn" disabled={loading || !input.trim()}>
          <Send size={14} aria-hidden="true" /> Ask
        </button>
      </form>

      <div className="assistant-footer">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>
          Only verified sources ({catalogSources[0]?.publisher}, NIH, CDC, WHO, Mayo Clinic) are cited. Educational guide only — never replaces your doctor.
        </span>
      </div>
    </section>
  );
}
