import { ArrowUpRight, CircleHelp } from 'lucide-react';
import { getReportFlagDefinition, getUnitDefinition } from '../../data/terms.en';
import type { LabResult, MarkerGuide } from '../report/model';

export function TermHelp({ result, guide }: { result: LabResult; guide?: MarkerGuide }) {
  const unit = getUnitDefinition(result.unit);
  const flag = getReportFlagDefinition(result.reportFlag);
  const sourceLabel = guide?.sourceLabel ?? unit?.sourceLabel;
  const sourceUrl = guide?.sourceUrl ?? unit?.sourceUrl;
  if (!unit && !flag) return null;

  const summary = unit && flag
    ? `Understand ${unit.label} and the ${flag.label} flag`
    : unit
      ? `What does ${unit.label} mean?`
      : `What does ${result.reportFlag} mean on this report?`;

  return (
    <details className="term-help">
      <summary><CircleHelp size={14} aria-hidden="true" /><span>{summary}</span></summary>
      <div className="term-help-body">
        {unit && <div><p><strong>{unit.label}</strong> — {unit.explanation}</p>{sourceUrl && sourceLabel && <a href={sourceUrl} target="_blank" rel="noreferrer">Read source: {sourceLabel} <ArrowUpRight size={13} aria-hidden="true" /></a>}</div>}
        {flag && <p><strong>{result.reportFlag} on this report</strong> — {flag.explanation}</p>}
        <p className="term-help-note">These notes explain report labels. They do not change the value or interval shown above.</p>
      </div>
    </details>
  );
}
