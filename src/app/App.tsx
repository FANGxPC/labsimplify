import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Bot, Check, ChevronDown,
  CircleHelp, ClipboardList, FileText, FlaskConical, LockKeyhole, Printer, RotateCcw, ShieldCheck,
  Sparkles, Upload, X,
} from 'lucide-react';
import type { ExtractProgress } from '../features/import/extractDocument';
import { getSupportedFileMimeType } from '../features/import/fileTypes';
import { getRangeStatus, systemForMarker, type BodySystemId, type LabResult, type MarkerGuide, type RangeStatus, type ReportVisit } from '../features/report/model';
import { everydayGuides } from '../data/everydayGuides.en';
import { markerGuides, systemNames } from '../data/markerGuides.en';
import { TermHelp } from '../features/guides/TermHelp';
import { BiologyExplorer } from '../features/biology/BiologyExplorer';
import { ReportAssistant } from '../features/chat/ReportAssistant';
import { PanelVisualOverview } from '../features/visualizations/PanelVisualOverview';
import { PlainReportSummary } from '../features/visualizations/PlainReportSummary';
import { ReportSpotlight } from '../features/visualizations/ReportSpotlight';
import { buildQuestions } from '../features/visit-prep/buildQuestions';
import { Notice } from './Notice';

const BodyMap = lazy(() => import('../features/body-map/BodyMap').then((module) => ({ default: module.BodyMap })));
const CompareChart = lazy(() => import('../features/visualizations/CompareChart').then((module) => ({ default: module.CompareChart })));
const SourcePreview = lazy(() => import('../features/import/SourcePreview').then((module) => ({ default: module.SourcePreview })));

type View = 'welcome' | 'review' | 'results';
type ResultsTab = 'overview' | 'ask' | 'compare' | 'visit';

const statusText: Record<RangeStatus, string> = { below: 'Below report range', within: 'Within report range', above: 'Above report range', 'needs-review': 'Check this result' };
const statusIcon = { below: ArrowDownRight, within: Check, above: ArrowUpRight, 'needs-review': CircleHelp };
const normalizeLabName = (value: string) => value.trim().toLocaleLowerCase();

function formatDate(date: string) {
  if (!date) return 'Date not set';
  const parsed = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(parsed);
}

function canonicalize(label: string) {
  const key = label.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (['creatinine', 'serumcreatinine', 'bloodcreatinine'].includes(key)) return 'creatinine';
  if (['alt', 'alaninetransaminase', 'sgpt'].includes(key)) return 'alt';
  if (['glucose', 'bloodglucose', 'fastingglucose'].includes(key)) return 'glucose';
  if (['hba1c', 'hemoglobina1c', 'glycatedhemoglobin'].includes(key)) return 'hba1c';
  if (['egfr', 'estimatedgfr'].includes(key)) return 'egfr';
  if (['hemoglobin', 'haemoglobin', 'hgb'].includes(key)) return 'hemoglobin';
  if (['wbc', 'whitebloodcells', 'whitebloodcellcount'].includes(key)) return 'wbc';
  if (['platelets', 'plateletcount'].includes(key)) return 'platelets';
  if (['totalcholesterol', 'cholesteroltotal'].includes(key)) return 'total-cholesterol';
  if (['ldl', 'ldlcholesterol'].includes(key)) return 'ldl';
  if (['hdl', 'hdlcholesterol'].includes(key)) return 'hdl';
  return undefined;
}

function StatusPill({ status }: { status: RangeStatus }) {
  const Icon = statusIcon[status];
  return <span className={`status-pill status-${status}`}><Icon size={14} aria-hidden="true" />{statusText[status]}</span>;
}

function SourceKindLabel({ kind }: { kind: LabResult['sourceKind'] }) {
  if (kind === 'local-ocr') return <>Read from scanned page · review carefully</>;
  if (kind === 'selectable-text') return <>Read from selectable PDF text</>;
  if (kind === 'synthetic-sample') return <>Fictional demo text · page 1</>;
  return <>Added manually · page reference not available</>;
}

function RangeBar({ result }: { result: LabResult }) {
  const status = getRangeStatus(result);
  const low = result.referenceLow;
  const high = result.referenceHigh;
  if (status === 'needs-review' || low === undefined || high === undefined || result.numericValue === undefined || high <= low) {
    return <div className="range-needs-review"><CircleHelp size={15} /> Add or check the reference interval printed on this report.</div>;
  }
  const span = high - low;
  const position = Math.max(4, Math.min(96, ((result.numericValue - (low - span * 0.4)) / (span * 1.8)) * 100));
  return (
    <div className="range-visual" aria-label={`${result.valueText} ${result.unit ?? ''}; report interval ${low} to ${high} ${result.unit ?? ''}`}>
      <div className="range-track"><span className="range-zone-low" /><span className="range-zone-in" /><span className="range-zone-high" /><span className={`range-marker marker-${status}`} style={{ left: `${position}%` }} /></div>
      <div className="range-labels"><span>Lower than interval</span><span>Report interval</span><span>Higher than interval</span></div>
      <div className="range-values"><strong>{low}–{high} {result.unit}</strong><span>printed on this report</span></div>
    </div>
  );
}

function ResultCard({ result, onClick, selected }: { result: LabResult; onClick: () => void; selected: boolean }) {
  const status = getRangeStatus(result);
  return (
    <button type="button" className={`result-card ${selected ? 'result-card-selected' : ''}`} onClick={onClick}>
      <span className="result-card-top"><span className="result-name">{result.originalLabel || 'Unnamed result'}</span><StatusPill status={status} /></span>
      <span className="result-reading"><strong>{result.valueText || '—'}</strong><span>{result.unit}</span></span>
      <span className="result-ref">Report interval: {result.referenceLow ?? '—'}–{result.referenceHigh ?? '—'} {result.unit}</span>
    </button>
  );
}

function SourceDisclosure({ report, pageNumber, sourceBox }: { report: ReportVisit; pageNumber: number; sourceBox?: LabResult['sourceBox'] }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="source-page source-preview-toggle" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>View original report page</summary>
      {open && <Suspense fallback={<p className="source-loading">Opening the report page…</p>}><SourcePreview url={report.sourceUrl!} mimeType={report.sourceMimeType ?? 'application/pdf'} pageNumber={pageNumber || 1} sourceBox={sourceBox} /></Suspense>}
      <p className="source-preview-caption">{sourceBox ? 'The outline marks the exact source row matched to this result.' : 'The quoted source is shown above. No outline appears when a text match cannot be verified.'}</p>
    </details>
  );
}

function GuidePanel({ result, reports, onAskTest }: { result: LabResult; reports: ReportVisit[]; onAskTest: (result: LabResult) => void }) {
  const guide: MarkerGuide | undefined = result.canonicalKey ? markerGuides[result.canonicalKey] : undefined;
  const everyday = result.canonicalKey ? everydayGuides[result.canonicalKey] : undefined;
  const status = getRangeStatus(result);
  const statusMeaning = everyday
    ? status === 'above'
      ? everyday.aboveMeaning
      : status === 'below'
        ? everyday.belowMeaning
        : status === 'within'
          ? everyday.withinMeaning
          : ''
    : '';
  const sourceReport = reports.find((report) => report.id === result.reportId);
  const sourcePage = sourceReport?.sourcePages.find((page) => page.pageNumber === result.pageNumber);
  return (
    <aside className="guide-panel" aria-labelledby="guide-title">
      <div className="guide-kicker">
        <BookOpen size={15} /> IN PLAIN WORDS{everyday ? ` · ${everyday.nickname.toUpperCase()}` : ''}
      </div>
      <h3 id="guide-title">{guide?.plainName ?? result.originalLabel}</h3>
      <p>
        {everyday
          ? everyday.bodyJob
          : guide?.simpleExplanation ??
            'LabSimplify does not have a built-in illustrated card for this test name yet, so your exact number and printed interval stay shown below. Click "Ask Q&A / Gemini" to get a simple verified explanation from MedlinePlus, NIH, and Mayo Clinic.'}
      </p>
      {statusMeaning && (
        <p className={`guide-status-meaning tone-box-${status}`}>
          <strong>What your number ({result.valueText} {result.unit ?? ''}) means:</strong> {statusMeaning}
        </p>
      )}
      {guide && <details className="more-context"><summary>More helpful background <ChevronDown size={14} /></summary><p>{guide.moreContext}</p></details>}
      <RangeBar result={result} />
      <TermHelp result={result} guide={guide} />
      <div className="guide-ask-row">
        <button type="button" className="guide-ask-btn" onClick={() => onAskTest(result)}>
          <Bot size={14} aria-hidden="true" /> Ask Q&amp;A / Gemini to explain {result.originalLabel || 'this test'} simply
        </button>
      </div>
      <BiologyExplorer result={result} />
      <div className="guide-divider" />
      <div className="source-title"><span><FileText size={15} /> Where this came from</span><span>Page {result.pageNumber || '—'}</span></div>
      <blockquote className="source-quote">{result.sourceText || 'No source line was captured. Please check this value against the original document.'}</blockquote>
      <div className="source-origin"><span className="origin-dot" /><SourceKindLabel kind={result.sourceKind} /></div>
      {sourceReport?.sourceUrl && result.pageNumber > 0 && <SourceDisclosure report={sourceReport} pageNumber={result.pageNumber} sourceBox={result.sourceBox} />}
      {sourcePage && <details className="source-page"><summary>View text read from this page</summary><pre>{sourcePage.text}</pre></details>}
      {guide && <a className="guide-source-link" href={guide.sourceUrl} target="_blank" rel="noreferrer">Read full guide on {guide.sourceLabel} <ArrowUpRight size={14} /></a>}
    </aside>
  );
}

function ComparePanel({ reports, selectedResult, selectedResultId, onSelectResult }: { reports: ReportVisit[]; selectedResult: LabResult; selectedResultId: string; onSelectResult: (result: LabResult) => void }) {
  const visits = [...reports].sort((a, b) => a.date.localeCompare(b.date));
  const markerIdentity = (row: LabResult) => row.canonicalKey ?? row.originalLabel.toLowerCase().trim();
  const compareOptions = (visits.at(-1)?.results ?? []).filter((row, index, all) => all.findIndex((item) => markerIdentity(item) === markerIdentity(row)) === index);
  const selectedOption = compareOptions.find((row) => markerIdentity(row) === markerIdentity(selectedResult)) ?? compareOptions[0];
  const selectedLabel = selectedResult.originalLabel.toLowerCase().trim();
  const sameMarker = visits.map((report) => ({ report, result: report.results.find((row) => selectedResult.canonicalKey ? row.canonicalKey === selectedResult.canonicalKey : row.originalLabel.toLowerCase().trim() === selectedLabel) })).filter((item): item is { report: ReportVisit; result: LabResult } => Boolean(item.result));
  const firstLabName = normalizeLabName(visits[0]?.labName ?? '');
  const knownLab = Boolean(firstLabName && firstLabName !== 'lab name not recognized' && visits.every((report) => normalizeLabName(report.labName) === firstLabName));
  const sameUnit = sameMarker.length >= 2 && Boolean(sameMarker[0].result.unit) && sameMarker.every((item) => item.result.unit === sameMarker[0].result.unit);
  const distinctDates = sameMarker.length >= 2 && new Set(sameMarker.map((item) => item.report.date)).size === sameMarker.length;
  const numericValues = sameMarker.length >= 2 && sameMarker.every((item) => Number.isFinite(item.result.numericValue));
  const comparable = sameMarker.length >= 2 && sameUnit && knownLab && numericValues && distinctDates && sameMarker.every((item) => item.report.date);
  const first = sameMarker[0];
  const last = sameMarker[sameMarker.length - 1];
  const difference = first?.result.numericValue !== undefined && last?.result.numericValue !== undefined ? last.result.numericValue - first.result.numericValue : undefined;
  const chartData = sameMarker.map(({ report, result }) => ({ date: formatDate(report.date), value: result.numericValue, unit: result.unit, label: result.valueText }));
  return (
    <section className="compare-panel" aria-labelledby="compare-title">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-rule" /> REPORT TO REPORT</div><h2 id="compare-title">See how the same test was recorded.</h2><p>Only matching tests, units, dates, and lab names are compared. Different test methods may still affect comparisons.</p></div><span className="compare-count">{reports.length} reports</span></div>
      <div className="compare-layout">
        <div className="compare-main">
          <div className="compare-select-row"><label htmlFor="compare-test">Choose a test</label><select id="compare-test" value={selectedOption?.id ?? selectedResultId} onChange={(event) => { const row = compareOptions.find((item) => item.id === event.target.value); if (row) onSelectResult(row); }}>{compareOptions.map((row) => <option key={row.id} value={row.id}>{row.originalLabel}</option>)}</select></div>
          {comparable && difference !== undefined ? (
            <article className="change-card"><div className="change-card-top"><span><Activity size={16} /> WHAT CHANGED</span><span>{last?.result.unit}</span></div><div className="change-values"><div><small>{formatDate(first?.report.date ?? '')}</small><strong>{first?.result.valueText} <i>{first?.result.unit}</i></strong><StatusPill status={getRangeStatus(first!.result)} /></div><span className="change-arrow">→</span><div><small>{formatDate(last?.report.date ?? '')}</small><strong>{last?.result.valueText} <i>{last?.result.unit}</i></strong><StatusPill status={getRangeStatus(last!.result)} /></div></div><div className="change-delta"><span>Later minus earlier</span><strong>{difference > 0 ? '+' : ''}{Number(difference.toFixed(3))} {last?.result.unit}</strong></div><p>This is arithmetic between reported values. It does not say whether the change is good or bad.</p></article>
          ) : <div className="compare-not-ready"><CircleHelp size={17} /><div><strong>We can’t compare this test yet.</strong><span>{sameMarker.length < 2 ? 'Add another dated report with the same test.' : !sameUnit ? 'The units do not match across reports.' : !knownLab ? 'Confirm the same lab or facility name on each report.' : !distinctDates ? 'Each report needs a different date.' : 'A numeric value or report date is missing.'}</span></div></div>}
          <Suspense fallback={<div className="chart-card chart-empty">Opening comparison chart…</div>}><CompareChart data={chartData} marker={selectedResult.originalLabel} unit={selectedResult.unit} /></Suspense>
        </div>
        <aside className="compare-side"><div className="compare-side-title"><FileText size={17} /><strong>Report-specific ranges</strong></div>{sameMarker.map(({ report, result }) => <div className="report-compare-row" key={result.id}><span>{formatDate(report.date)}</span><strong>{result.referenceLow ?? '—'}–{result.referenceHigh ?? '—'} {result.unit}</strong><StatusPill status={getRangeStatus(result)} /></div>)}<p>Each report’s own interval stays attached to its result. These intervals are not standardized by this comparison.</p></aside>
      </div>
    </section>
  );
}

function VisitBrief({ reports, selected, onToggle, note, onNoteChange }: { reports: ReportVisit[]; selected: Set<string>; onToggle: (id: string) => void; note: string; onNoteChange: (value: string) => void }) {
  const results = reports.flatMap((report) => report.results.map((result) => ({ report, result }))).filter(({ result }) => result.confirmed);
  const chosen = results.filter(({ result }) => selected.has(result.id));
  const questions = buildQuestions(chosen.map(({ result }) => result));
  return (
    <section className="visit-panel" aria-labelledby="visit-title">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-rule" /> APPOINTMENT PREPARATION</div><h2 id="visit-title">Bring a clearer set of questions.</h2><p>Choose confirmed results to prepare a private, printable visit brief on this device.</p></div><button className="secondary-button print-button" type="button" onClick={() => window.print()}><Printer size={15} /> Print brief</button></div>
      <div className="visit-layout">
        <div className="visit-checklist"><h3>Include results</h3>{results.map(({ report, result }) => <label className="visit-check-row" key={result.id}><input type="checkbox" checked={selected.has(result.id)} onChange={() => onToggle(result.id)} /><span><strong>{result.originalLabel}</strong><small>{formatDate(report.date)} · {result.valueText} {result.unit}</small></span><StatusPill status={getRangeStatus(result)} /></label>)}{results.length === 0 && <p className="empty-copy">Confirm report rows first to prepare a visit brief.</p>}</div>
        <article className="visit-preview"><div className="visit-preview-head"><span><ClipboardList size={17} /> VISIT BRIEF</span><span>Private · not saved</span></div><h3>Questions to ask</h3>{questions.length ? <ul>{questions.map((question) => <li key={question}>{question}</li>)}</ul> : <p>Select a result to draft neutral questions from the report’s printed range.</p>}<div className="visit-note"><label htmlFor="visit-note-input">My note or question <span>(optional)</span></label><textarea id="visit-note-input" value={note} maxLength={500} rows={3} onChange={(event) => onNoteChange(event.currentTarget.value)} placeholder="Add a reminder or question in your own words." /><p className="visit-note-help">Held in this page’s memory and included when printed.</p><div className="visit-note-print" aria-hidden="true">{note.trim() || 'No personal note added.'}</div></div><div className="visit-included"><strong>Selected report details</strong>{chosen.map(({ report, result }) => <div key={result.id}><span>{result.originalLabel} · {formatDate(report.date)}</span><strong>{result.valueText} {result.unit} · {statusText[getRangeStatus(result)]}</strong><small>Printed interval: {result.referenceLow ?? 'not captured'}–{result.referenceHigh ?? 'not captured'} {result.unit}</small><small className="visit-source">{result.sourceText ? `Source: ${report.fileName}, page ${result.pageNumber || 'not captured'} · “${result.sourceText}”` : `Source: ${report.fileName}; no source line was captured.`}</small></div>)}</div><p className="visit-disclaimer">This brief helps organize a conversation; it does not interpret or recommend care.</p></article>
      </div>
    </section>
  );
}

export function App() {
  const envGeminiKey = String(import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
  const fileInput = useRef<HTMLInputElement>(null);
  const objectUrls = useRef<string[]>([]);
  const [view, setView] = useState<View>('welcome');
  const [tab, setTab] = useState<ResultsTab>('overview');
  const [reports, setReports] = useState<ReportVisit[]>([]);
  const [selectedSystem, setSelectedSystem] = useState<BodySystemId>('kidney');
  const [selectedResultId, setSelectedResultId] = useState('');
  const [visitSelection, setVisitSelection] = useState<Set<string>>(new Set());
  const [visitNote, setVisitNote] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState(() => envGeminiKey);
  const [pendingAskPrompt, setPendingAskPrompt] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState<ExtractProgress | null>(null);
  const [busy, setBusy] = useState(false);

  const allResults = useMemo(() => reports.flatMap((report) => report.results), [reports]);
  const latest = useMemo(() => [...reports].sort((a, b) => a.date.localeCompare(b.date)).at(-1), [reports]);
  const latestResults = latest?.results ?? [];
  const selectedResult = allResults.find((result) => result.id === selectedResultId) ?? latestResults[0];
  const selectedSystemRows = latestResults.filter((result) => result.confirmed && (selectedSystem === 'other' || systemForMarker(result.canonicalKey) === selectedSystem));
  const selectedGuideResult = selectedSystemRows.find((result) => result.id === selectedResultId) ?? selectedSystemRows[0];
  const chooseSystem = useCallback((system: BodySystemId) => {
    setSelectedSystem(system);
    const nextResult = latestResults.find((result) => result.confirmed && (system === 'other' || systemForMarker(result.canonicalKey) === system));
    if (nextResult) setSelectedResultId(nextResult.id);
  }, [latestResults]);
  const confirmedLatest = latestResults.filter((result) => result.confirmed);
  const counts = useMemo(() => {
    const map: Partial<Record<BodySystemId, number>> = {};
    confirmedLatest.forEach((result) => { const system = systemForMarker(result.canonicalKey); if (system !== 'other') map[system] = (map[system] ?? 0) + 1; });
    map.other = confirmedLatest.length;
    return map;
  }, [confirmedLatest]);
  const systemStatuses = useMemo(() => {
    const map: Partial<Record<BodySystemId, RangeStatus[]>> = {};
    confirmedLatest.forEach((result) => {
      const system = systemForMarker(result.canonicalKey);
      if (system !== 'other') map[system] = [...(map[system] ?? []), getRangeStatus(result)];
    });
    return map;
  }, [confirmedLatest]);

  function resetSession() {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current = [];
    setReports([]);
    setView('welcome');
    setTab('overview');
    setSelectedResultId('');
    setVisitSelection(new Set());
    setVisitNote('');
    setGeminiApiKey(envGeminiKey);
    setPendingAskPrompt(null);
    setError('');
    setProgress(null);
    setBusy(false);
    if (fileInput.current) fileInput.current.value = '';
  }

  function focusInitialResults(extracted: ReportVisit[]) {
    const latestReport = [...extracted].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
    const latestConfirmed = (latestReport?.results ?? []).filter((result) => result.confirmed);
    const firstFlagged = latestConfirmed.find((result) => {
      const status = getRangeStatus(result);
      return status === 'above' || status === 'below' || status === 'needs-review';
    });
    const initialFocusResult =
      firstFlagged ??
      latestConfirmed.find((result) => systemForMarker(result.canonicalKey) !== 'other') ??
      latestConfirmed[0];
    if (initialFocusResult) {
      setSelectedResultId(initialFocusResult.id);
      setSelectedSystem(systemForMarker(initialFocusResult.canonicalKey));
    } else {
      setSelectedSystem('kidney');
    }
  }

  async function loadDetailedDemo() {
    setError('');
    setBusy(true);
    setProgress({ message: 'Opening detailed multi-panel demo report', percent: 15 });
    try {
      const { extractDocument } = await import('../features/import/extractDocument');
      const fileNames = ['lab-report-detailed-visit-1.pdf', 'lab-report-detailed-visit-2.pdf'];
      const extracted: ReportVisit[] = [];
      const files: File[] = [];
      for (const [index, fileName] of fileNames.entries()) {
        setProgress({ message: `Preparing detailed visit ${index + 1} of 2`, percent: 25 + index * 35 });
        const response = await fetch(`${import.meta.env.BASE_URL}demo/${fileName}`);
        if (!response.ok) throw new Error('The detailed demo report file is missing.');
        const file = new File([await response.arrayBuffer()], fileName, { type: 'application/pdf' });
        files.push(file);
        const report = await extractDocument(file, (status) => setProgress({ message: `Detailed visit ${index + 1}: ${status.message}`, percent: Math.round(25 + index * 35 + status.percent * 0.35) }));
        report.fictional = true;
        report.results = report.results.map((row) => ({ ...row, confirmed: true }));
        extracted.push(report);
      }
      extracted.forEach((report, index) => {
        report.sourceUrl = URL.createObjectURL(files[index]);
        report.sourceMimeType = files[index].type;
        objectUrls.current.push(report.sourceUrl);
      });
      setReports(extracted);
      setVisitSelection(new Set(extracted.flatMap((r) => r.results).map((r) => r.id)));
      focusInitialResults(extracted);
      setTab('overview');
      setView('results');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The detailed demo report could not be opened locally.');
      setView('welcome');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function loadSample() {
    setError('');
    setBusy(true);
    setProgress({ message: 'Loading fictional report pair locally', percent: 0 });
    try {
      const { extractDocument } = await import('../features/import/extractDocument');
      const fileNames = ['lab-report-visit-1.pdf', 'lab-report-visit-2-scan.pdf'];
      const extracted: ReportVisit[] = [];
      const files: File[] = [];
      for (const [index, fileName] of fileNames.entries()) {
        setProgress({ message: `Opening fictional visit ${index + 1} of 2`, percent: index * 50 });
        const response = await fetch(`${import.meta.env.BASE_URL}demo/${fileName}`);
        if (!response.ok) throw new Error('The fictional sample report is missing. Please try the manual demo case later.');
        const file = new File([await response.arrayBuffer()], fileName, { type: 'application/pdf' });
        files.push(file);
        const report = await extractDocument(file, (status) => setProgress({ message: `Visit ${index + 1}: ${status.message}`, percent: Math.round(index * 50 + status.percent / 2) }));
        report.fictional = true;
        extracted.push(report);
      }
      extracted.forEach((report, index) => {
        report.sourceUrl = URL.createObjectURL(files[index]);
        report.sourceMimeType = files[index].type;
        objectUrls.current.push(report.sourceUrl);
      });
      setReports(extracted);
      setSelectedResultId(extracted[1]?.results[0]?.id ?? extracted[0]?.results[0]?.id ?? '');
      setSelectedSystem('kidney');
      setVisitSelection(new Set());
      setView('review');
      if (!extracted.some((report) => report.results.length)) setError('The fictional pages opened locally, but no rows were recognized. Add the results manually to continue.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The fictional sample could not be opened locally.');
      setView('welcome');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function handleFile(file?: File) {
    if (!file) return;
    const previousView = view;
    setError('');
    setBusy(true);
    setProgress({ message: 'Opening the document in this browser', percent: 2 });
    try {
      const { extractDocument } = await import('../features/import/extractDocument');
      const report = await extractDocument(file, setProgress);
      report.sourceMimeType = getSupportedFileMimeType(file);
      const previewFile = report.sourceMimeType && report.sourceMimeType !== file.type ? new Blob([file], { type: report.sourceMimeType }) : file;
      report.sourceUrl = URL.createObjectURL(previewFile);
      objectUrls.current.push(report.sourceUrl);
      setReports((current) => [...current, report]);
      setSelectedResultId(report.results[0]?.id ?? '');
      setView('review');
      if (!report.results.length) setError('I could not confidently recognize common result rows. Your document is still local; add the rows manually below or try a clearer PDF/image.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'This file could not be read locally. Try another file or enter the key rows manually.');
      setView(previousView);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  function openPicker() {
    setError('');
    fileInput.current?.click();
  }

  function updateResult(reportId: string, resultId: string, patch: Partial<LabResult>) {
    setReports((current) => current.map((report) => report.id !== reportId ? report : ({
      ...report,
      results: report.results.map((result) => result.id !== resultId ? result : ({ ...result, ...patch })),
    })));
  }

  function updateReport(reportId: string, patch: Partial<ReportVisit>) {
    setReports((current) => current.map((report) => report.id === reportId ? { ...report, ...patch } : report));
  }

  function editField(report: ReportVisit, result: LabResult, field: 'originalLabel' | 'valueText' | 'unit' | 'referenceLow' | 'referenceHigh' | 'reportFlag', value: string) {
    const patch: Partial<LabResult> = {};
    if (field === 'originalLabel') {
      patch.originalLabel = value;
      patch.canonicalKey = canonicalize(value);
    } else if (field === 'valueText') {
      patch.valueText = value;
      patch.numericValue = /^[<>]/.test(value.trim()) || !value.trim() ? undefined : Number(value.replace(',', '.'));
    } else if (field === 'unit') patch.unit = value;
    else if (field === 'reportFlag') patch.reportFlag = value.trim() || undefined;
    else patch[field] = value === '' ? undefined : Number(value.replace(',', '.'));
    updateResult(report.id, result.id, patch);
  }

  function addManualRow(report: ReportVisit) {
    const row: LabResult = { id: `${report.id}-manual-${Date.now()}`, reportId: report.id, originalLabel: '', valueText: '', sourceText: 'Added by you', pageNumber: 0, sourceKind: 'manual-entry', confirmed: false };
    setReports((current) => current.map((item) => item.id === report.id ? { ...item, results: [...item.results, row] } : item));
    setSelectedResultId(row.id);
  }

  function removeRow(reportId: string, resultId: string) {
    setReports((current) => current.map((report) => report.id === reportId ? { ...report, results: report.results.filter((result) => result.id !== resultId) } : report));
  }

  const rowsReady = allResults.length > 0 && allResults.every((result) => result.confirmed && result.originalLabel.trim() && result.valueText.trim() && result.unit?.trim());
  const everyRowReviewed = reports.length > 0 && rowsReady;
  function continueToResults() {
    if (!everyRowReviewed || !allResults.length) return;
    setView('results');
    setTab('overview');
    setVisitSelection(new Set(allResults.filter((result) => result.confirmed).map((result) => result.id)));
    focusInitialResults(reports);
  }

  function confirmSampleRows() {
    setReports((current) => current.map((report) => report.fictional ? { ...report, results: report.results.map((result) => ({ ...result, confirmed: true })) } : report));
  }

  function toggleVisitResult(id: string) {
    setVisitSelection((current) => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }

  function selectResult(result: LabResult) {
    setSelectedResultId(result.id);
    setSelectedSystem(systemForMarker(result.canonicalKey));
  }

  function openAskWithPrompt(prompt?: string) {
    if (prompt) setPendingAskPrompt(prompt);
    setTab('ask');
  }

  function askAboutResult(result: LabResult) {
    selectResult(result);
    const val = `${result.valueText} ${result.unit ?? ''}`.trim();
    openAskWithPrompt(
      `Explain my ${result.originalLabel} (${val}) result in simple everyday words — what it checks, common everyday reasons it shifts, helpful daily habits, and when to ask my doctor.`,
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to report</a>
      <header className="topbar">
        <a className="brand" href="#main" aria-label="LabSimplify home" onClick={(event) => { event.preventDefault(); resetSession(); }}><span className="brand-mark" aria-hidden="true"><FlaskConical size={18} strokeWidth={2} /></span><span>lab<span className="brand-light">simplify</span></span></a>
        <div className="topbar-right"><span className="topbar-label"><span className="live-dot" /> {view === 'results' ? 'Private session' : 'Files stay in this browser'}</span>{view !== 'welcome' && <button className="text-button" type="button" onClick={resetSession}><RotateCcw size={15} /> Clear session</button>}</div>
      </header>

      <main id="main" className={`main-content ${view === 'results' ? 'results-main' : ''}`}>
        {view === 'welcome' && <section className="welcome-grid" aria-labelledby="welcome-title">
          <div className="welcome-copy">
            <div className="eyebrow"><span className="eyebrow-rule" /> MEDICAL REPORTS, MADE SIMPLE</div>
            <h1 id="welcome-title" className="display">Understand<br />your <span className="outline">labs</span>.</h1>
            <p className="welcome-lede lead">LabSimplify explains complex lab numbers in plain English, links every result to 3D organs, and helps you know what to ask your doctor.</p>
            <div className="welcome-actions">
              <button className="primary-button" type="button" onClick={loadDetailedDemo} disabled={busy}><Sparkles size={17} /> Launch detailed demo report <ArrowRight size={17} /></button>
              <button className="secondary-button" type="button" onClick={openPicker} disabled={busy}><Upload size={16} /> Choose a report</button>
              <button className="text-button ocr-demo-link" type="button" onClick={loadSample} disabled={busy}>Or test local PDF + scanned OCR extraction</button>
              <input ref={fileInput} className="visually-hidden" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" aria-label="Choose a PDF or image report" onChange={(event) => handleFile(event.currentTarget.files?.[0])} />
            </div>
            {error && <p className="error-banner" role="alert">{error}</p>}
            {busy && progress && <div className="upload-progress" role="status"><span>{progress.message}</span><div><i style={{ width: `${progress.percent}%` }} /></div></div>}
            <div className="trust-row"><div className="trust-icon"><LockKeyhole size={15} /></div><div><strong>Your report stays on this device.</strong><span>Local document reading · no account · optional free Gemini Q&amp;A</span></div></div>
          </div>
          <div className="welcome-art" role="img" aria-label="Fictional report values connected to simple body system markers">
            <div className="art-orbit art-orbit-one" /><div className="art-orbit art-orbit-two" />
            <div className="art-report-card"><div className="art-report-top"><span><FileText size={15} /> REPORT VIEW</span><span className="art-demo-tag">FICTIONAL DATA</span></div><div className="art-report-title">A clearer view of the numbers</div><div className="art-row"><span>Creatinine</span><span className="art-value">1.3 <i>mg/dL</i></span><span className="art-range">Read in context</span></div><div className="art-row"><span>ALT</span><span className="art-value">49 <i>U/L</i></span><span className="art-range">See report range</span></div><div className="art-row"><span>Glucose</span><span className="art-value">104 <i>mg/dL</i></span><span className="art-range art-range-neutral">Trace to source</span></div><div className="art-range-line"><span /><span /><span /><i /></div><div className="art-source"><span className="source-pin" /> Each value stays linked to its report line</div></div>
            <div className="art-body-card"><div className="art-body-head"><span>BODY SYSTEM LINKS</span><span>01 / 03</span></div><div className="art-body-figure" aria-hidden="true"><div className="mini-head" /><div className="mini-neck" /><div className="mini-torso" /><div className="mini-organ mini-liver" /><div className="mini-organ mini-kidney mini-kidney-left" /><div className="mini-organ mini-kidney mini-kidney-right" /><div className="mini-arm mini-arm-left" /><div className="mini-arm mini-arm-right" /></div><div className="art-body-label"><span className="body-label-dot" /> Test association, never diagnosis <ArrowUpRight size={13} /></div></div>
            <div className="art-link"><span /><span /><span /></div><div className="art-caption"><span className="caption-mark"><Check size={12} /></span>Read it · trace it · ask better questions</div>
          </div>
          <div className="welcome-bottom"><div className="bottom-step"><span className="step-no index" aria-hidden="true">01</span><span><strong>Check</strong><small>Confirm what the report says.</small></span></div><div className="bottom-step"><span className="step-no index" aria-hidden="true">02</span><span><strong>Explore</strong><small>See the linked system and range.</small></span></div><div className="bottom-step"><span className="step-no index" aria-hidden="true">03</span><span><strong>Prepare</strong><small>Take questions to your clinician.</small></span></div></div>
          <div className="welcome-safety"><ShieldCheck size={15} /> Education and appointment preparation. Not a diagnosis or treatment recommendation.</div>
        </section>}

        {view === 'review' && <section className="review-page" aria-labelledby="review-title">
          <div className="review-topline"><button className="back-button" type="button" onClick={resetSession}><ArrowLeft size={15} /> Back</button><span className="eyebrow"><span className="eyebrow-rule" /> STEP 1 OF 2 · CHECK THE REPORT</span><span className="review-private"><LockKeyhole size={14} /> Local session</span></div>
          <div className="review-heading"><div><h1 id="review-title">Does this match your page?</h1><p>Check the test name, value, unit, printed interval, and any report flag. Confirm the lab name and date if you plan to compare visits.</p></div><Notice /></div>
          {reports.some((report) => report.fictional) && <div className="fictional-banner"><Sparkles size={16} /><div><strong>Every value, interval, and flag here is invented.</strong><span>This sample is only for showing how the interface works. These details are not medical guidance or recommended thresholds.</span></div><button type="button" onClick={confirmSampleRows}>Confirm sample rows</button></div>}
          {error && <p className="error-banner review-error" role="alert">{error}</p>}
          <div className="reports-review">{reports.map((report) => <article className="report-review-card" key={report.id}>
            <div className="report-review-head"><div><span className="report-file-icon"><FileText size={17} /></span><div><strong>{report.fileName}</strong><small>{report.fictional ? 'Fictional teaching lab' : report.sourcePages.some((page) => page.sourceKind === 'local-ocr') ? 'Scanned page · local OCR' : 'Text read locally'}</small></div></div><div className="report-meta-fields"><label className="report-date-field">Report date<input type="date" aria-label={'Report date for ' + report.fileName} value={report.date} onChange={(event) => updateReport(report.id, { date: event.target.value })} /></label><label className="report-date-field">Lab or facility<input type="text" aria-label={'Lab or facility for ' + report.fileName} placeholder="Not captured" value={report.labName === 'Lab name not recognized' ? '' : report.labName} onChange={(event) => updateReport(report.id, { labName: event.currentTarget.value })} /></label></div></div>
            {report.results.length ? <div className="review-table-wrap"><table className="review-table"><thead><tr><th scope="col">Confirm</th><th scope="col">Test name</th><th scope="col">Result</th><th scope="col">Unit</th><th scope="col">Printed range</th><th scope="col">Flag</th><th scope="col">Source line</th><th scope="col"><span className="visually-hidden">Remove row</span></th></tr></thead><tbody>{report.results.map((result) => <tr key={result.id} className={result.confirmed ? 'review-confirmed' : ''}><td><input type="checkbox" aria-label={`Confirm ${result.originalLabel || 'unnamed result'}`} checked={result.confirmed} onChange={(event) => updateResult(report.id, result.id, { confirmed: event.target.checked })} /></td><td><input aria-label={'Test name for ' + (result.originalLabel || 'unnamed result')} value={result.originalLabel} onChange={(event) => editField(report, result, 'originalLabel', event.target.value)} /></td><td><input aria-label={'Result value for ' + (result.originalLabel || 'unnamed result')} value={result.valueText} onChange={(event) => editField(report, result, 'valueText', event.target.value)} /></td><td><input aria-label={'Unit for ' + (result.originalLabel || 'unnamed result')} value={result.unit ?? ''} onChange={(event) => editField(report, result, 'unit', event.target.value)} /></td><td><div className="range-edit"><input aria-label={'Lower report interval for ' + (result.originalLabel || 'unnamed result')} value={result.referenceLow ?? ''} onChange={(event) => editField(report, result, 'referenceLow', event.target.value)} /><span>to</span><input aria-label={'Upper report interval for ' + (result.originalLabel || 'unnamed result')} value={result.referenceHigh ?? ''} onChange={(event) => editField(report, result, 'referenceHigh', event.target.value)} /></div></td><td><input aria-label={'Report flag for ' + (result.originalLabel || 'unnamed result')} placeholder="—" value={result.reportFlag ?? ''} onChange={(event) => editField(report, result, 'reportFlag', event.target.value)} /></td><td className="source-cell"><details><summary><span className={`source-type source-${result.sourceKind}`}>{result.sourceKind === 'local-ocr' ? 'OCR · check' : result.sourceKind === 'synthetic-sample' ? 'Sample' : result.sourceKind === 'manual-entry' ? 'Manual' : 'PDF text'}</span></summary><blockquote>{result.sourceText || 'No matching source line found. Check your original page.'}</blockquote></details></td><td><button className="icon-button remove-row" type="button" aria-label={`Remove ${result.originalLabel || 'unnamed result'}`} onClick={() => removeRow(report.id, result.id)}><X size={15} /></button></td></tr>)}</tbody></table></div> : <div className="no-rows"><CircleHelp size={18} /><span>No common result rows were recognized. You can add rows from your report below.</span></div>}
            <div className="report-review-foot"><span>{report.results.filter((result) => result.confirmed).length} of {report.results.length} rows confirmed</span><button className="text-button add-row-button" type="button" onClick={() => addManualRow(report)}>+ Add a result manually</button></div>
          </article>)}</div>
          <div className="review-actions"><span>{everyRowReviewed ? 'All included rows are confirmed.' : 'Each included row needs a test name, value, unit, and confirmation. A missing printed interval will stay marked “Needs review.”'}</span><button className="primary-button" type="button" onClick={continueToResults} disabled={!everyRowReviewed}>Explore my report <ArrowRight size={16} /></button></div>
        </section>}

        {view === 'results' && latest && <section className="results-workspace" aria-labelledby="workspace-title">
          <div className="workspace-heading"><div><div className="eyebrow"><span className="eyebrow-rule" /> YOUR REPORT · {reports.length} {reports.length === 1 ? 'VISIT' : 'VISITS'}</div><h1 id="workspace-title">{reports.length === 2 && reports.every((report) => report.fictional) ? 'A clearer picture, together.' : 'Your results, with context.'}</h1><p>{latest.labName && latest.labName !== 'Lab name not recognized' ? latest.labName : 'Lab name not provided'} <span>·</span> {formatDate(latest.date)}</p></div><div className="workspace-actions"><span className="workspace-private"><LockKeyhole size={14} /> This session is not saved</span><button className="secondary-button" type="button" onClick={() => setView('review')}>Review parsed rows</button><button className="secondary-button" type="button" onClick={openPicker}><Upload size={15} /> Add another report</button><input ref={fileInput} className="visually-hidden" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" aria-label="Add another PDF or image report" onChange={(event) => handleFile(event.currentTarget.files?.[0])} /></div></div>
          {busy && progress && <div className="upload-progress" role="status"><span>{progress.message}</span><div><i style={{ width: `${progress.percent}%` }} /></div></div>}
          {reports.some((report) => report.fictional) && <div className="sample-note"><Sparkles size={15} /><span>Fictional demonstration reports. Every value, interval, and flag is invented; these are not medical guidance.</span></div>}
          <nav className="workspace-tabs" aria-label="Report views">
            <button type="button" className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>Overview <span>{confirmedLatest.length}</span></button>
            <button type="button" className={tab === 'ask' ? 'active' : ''} onClick={() => setTab('ask')}><Bot size={13} aria-hidden="true" /> Ask Q&amp;A</button>
            <button type="button" className={tab === 'compare' ? 'active' : ''} onClick={() => setTab('compare')}>Compare visits <span>{reports.length}</span></button>
            <button type="button" className={tab === 'visit' ? 'active' : ''} onClick={() => setTab('visit')}>Visit brief <span><Printer size={13} /></span></button>
          </nav>
          {tab === 'overview' && <>
            <div className="summary-strip"><div className="summary-intro"><strong>Latest report</strong><span>Statuses use this report’s printed intervals.</span></div>{(['above', 'within', 'below', 'needs-review'] as RangeStatus[]).map((status) => <div className={`summary-item sum-${status}`} key={status}><strong>{confirmedLatest.filter((result) => getRangeStatus(result) === status).length}</strong><span>{status === 'needs-review' ? 'Needs review' : statusText[status].replace(' report range', '')}</span></div>)}</div>
            <PlainReportSummary
              results={confirmedLatest}
              apiKey={geminiApiKey}
              onApiKeyChange={setGeminiApiKey}
              onSelectResult={selectResult}
              onOpenAsk={openAskWithPrompt}
            />
            <ReportSpotlight results={confirmedLatest} selectedResultId={selectedResult?.id ?? ''} onSelectResult={selectResult} />
            <div className="overview-grid">
              <section className="map-card" aria-labelledby="map-title"><div className="card-section-head"><div><div className="eyebrow"><span className="eyebrow-rule" /> EXPLORE ASSOCIATED SYSTEMS</div><h2 id="map-title">Where these tests connect.</h2></div><span className="map-badge"><span className="live-dot" /> Interactive 3D Atlas</span></div><Suspense fallback={<div className="body-map-loading">Loading the system map…</div>}><BodyMap selectedSystem={selectedSystem} onSelect={chooseSystem} counts={counts} systemStatuses={systemStatuses} results={confirmedLatest} /></Suspense><div className="system-explainer"><div className="system-explainer-icon"><Activity size={17} /></div><div><strong>{selectedSystem === 'other' ? 'All report-mapped systems' : (systemNames[selectedSystem] ?? 'Body system')}</strong><span>{selectedSystemRows.length ? `${selectedSystemRows.length} confirmed test${selectedSystemRows.length === 1 ? '' : 's'} in the latest report ${selectedSystemRows.length === 1 ? 'is' : 'are'} associated with ${selectedSystem === 'other' ? 'the highlighted organs above' : 'this system'}.` : 'No confirmed supported tests in the latest report are linked to this system.'}</span></div></div></section>
              <section className="results-list-card" aria-labelledby="results-title"><div className="card-section-head results-head"><div><div className="eyebrow"><span className="eyebrow-rule" /> CONFIRMED RESULTS</div><h2 id="results-title">{selectedSystem === 'other' ? 'All test rows' : `${systemNames[selectedSystem]} tests`}</h2></div><span className="subtle-count">{selectedSystemRows.length} shown · {confirmedLatest.length} total</span></div><div className="result-list">{selectedSystemRows.map((result) => <ResultCard key={result.id} result={result} selected={selectedResult?.id === result.id} onClick={() => selectResult(result)} />)}{!selectedSystemRows.length && <div className="empty-copy">No confirmed results are linked to this system in the latest report. Choose another system or All tests.</div>}</div>{selectedGuideResult && <GuidePanel result={selectedGuideResult} reports={reports} onAskTest={askAboutResult} />}</section>
            </div>
            <PanelVisualOverview results={confirmedLatest} selectedResultId={selectedResult?.id ?? ''} onSelectResult={selectResult} />
          </>}
          {tab === 'ask' && (
            <ReportAssistant
              results={confirmedLatest}
              activeResult={selectedResult}
              apiKey={geminiApiKey}
              onApiKeyChange={setGeminiApiKey}
              pendingPrompt={pendingAskPrompt}
              onPendingPromptHandled={() => setPendingAskPrompt(null)}
            />
          )}
          {tab === 'compare' && selectedResult && <ComparePanel reports={reports} selectedResult={selectedResult} selectedResultId={selectedResult.id} onSelectResult={selectResult} />}
          {tab === 'visit' && <VisitBrief reports={reports} selected={visitSelection} onToggle={toggleVisitResult} note={visitNote} onNoteChange={setVisitNote} />}
          <div className="workspace-footer"><ShieldCheck size={15} /><span>LabSimplify explains report wording and shows the report’s own ranges. It cannot diagnose a condition or tell you what treatment to use.</span><button type="button" onClick={resetSession}>Clear all report data <X size={14} /></button></div>
        </section>}
      </main>

      <footer className="site-footer"><Notice /><span className="footer-note">Your document is processed in this browser. For learning and appointment preparation only.</span></footer>
    </div>
  );
}
