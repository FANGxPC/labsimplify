import { AlertCircle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import { markerGuides, systemNames } from '../../data/markerGuides.en';
import { getRangeStatus, systemForMarker, type LabResult } from '../report/model';

interface ReportSpotlightProps {
  results: LabResult[];
  selectedResultId: string;
  onSelectResult: (result: LabResult) => void;
}

function formatDelta(value: number): string {
  return Number.isInteger(value) ? String(value) : Number(value.toFixed(2)).toString();
}

function distanceSummary(result: LabResult): string {
  const status = getRangeStatus(result);
  const { numericValue, referenceLow, referenceHigh, unit } = result;
  if (typeof numericValue !== 'number' || typeof referenceLow !== 'number' || typeof referenceHigh !== 'number') {
    return 'Check printed interval';
  }
  const u = unit ? ` ${unit}` : '';
  if (status === 'above') return `${formatDelta(numericValue - referenceHigh)}${u} above top limit (${referenceHigh}${u})`;
  if (status === 'below') return `${formatDelta(referenceLow - numericValue)}${u} below bottom limit (${referenceLow}${u})`;
  return `Inside ${referenceLow}–${referenceHigh}${u} range`;
}

function plainAttentionMessage(result: LabResult): string {
  const status = getRangeStatus(result);
  const key = result.canonicalKey;
  if (status === 'above') {
    if (key === 'alt') return 'ALT works inside liver cells. A mild bump often happens temporarily from medicines, supplements, stored liver fat, or intense workouts — usually with zero pain.';
    if (key === 'glucose') return 'Sugar in your blood at the moment of the draw ran above the limit. A recent meal, poor sleep, or fasting timing can shift this snapshot fast.';
    if (key === 'hba1c') return 'Your ~3-month average sugar sits just above the cutoff — often a helpful early signal where daily walks and food swaps make a real difference.';
    if (key === 'creatinine') return 'Muscle waste creatinine is above range. Drinking too little water, hard workouts, or slower kidney filtering can push it up.';
    if (key === 'ldl') return 'Extra "delivery" cholesterol is circulating along blood vessels. Daily soluble fiber (oats/beans) and olive oil swaps commonly help alongside doctor advice.';
    if (key === 'total-cholesterol') return 'Combined blood cholesterol is above range — look directly at LDL ("delivery") vs. HDL ("cleanup") right beside it for the full story.';
    if (key === 'wbc') return 'White immune cells are elevated — often your body’s response to a recent cold, allergy, inflammation, or stress.';
    if (key === 'platelets') return 'Clotting platelets sit above range; temporary bumps commonly follow inflammation or low iron.';
    return 'This test is above the lab’s normal band. Click to see plain-language reasons, habits, and questions for your doctor.';
  }
  if (status === 'below') {
    if (key === 'egfr') return 'Estimated kidney filtering speed is below the printed cutoff — hydration, recent exercise, and medicines all matter when reviewing it.';
    if (key === 'hemoglobin') return 'Oxygen-carrying hemoglobin is below normal, which can leave people feeling tired or winded. Doctors commonly check iron, B12, or folate next.';
    if (key === 'hdl') return 'Helpful "cleanup" cholesterol is below target, leaving fewer sweepers to carry spare fat off vessel walls. Regular walking & healthy fats help support it.';
    if (key === 'wbc') return 'Immune patrol cells are slightly below range — mild dips often follow common viral bugs or medicines.';
    if (key === 'platelets') return 'Fewer tiny clotting patches are circulating in this tube — doctors sometimes check iron or repeat a tube check.';
    return 'This test is below the lab’s normal band. Click to see plain-language reasons, habits, and questions for your doctor.';
  }
  return 'Check this number or range against your original PDF page.';
}

export function ReportSpotlight({ results, selectedResultId, onSelectResult }: ReportSpotlightProps) {
  if (!results.length) return null;

  const flagged = results.filter((r) => {
    const s = getRangeStatus(r);
    return s === 'above' || s === 'below' || s === 'needs-review';
  });
  const withinCount = results.filter((r) => getRangeStatus(r) === 'within').length;

  if (flagged.length === 0) {
    return (
      <section className="spotlight-banner spotlight-calm" aria-labelledby="spotlight-title">
        <div className="spotlight-head">
          <div className="spotlight-icon-calm"><CheckCircle2 size={20} aria-hidden="true" /></div>
          <div>
            <h2 id="spotlight-title">All {withinCount} confirmed results are inside your report’s normal ranges</h2>
            <p>Click any organ pin or test below to explore in simple words what each measurement checks inside your body.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="spotlight-banner" aria-labelledby="spotlight-title">
      <div className="spotlight-head">
        <div className="spotlight-icon-alert"><AlertCircle size={20} aria-hidden="true" /></div>
        <div>
          <h2 id="spotlight-title">
            {flagged.length === 1
              ? '1 result stands out outside your report’s normal range'
              : `${flagged.length} individual results sit outside normal ranges`}
          </h2>
          <p>
            Click any highlighted card to jump straight to its organ on the 3D body map and read its everyday explanation &amp; tips.
            {withinCount > 0 ? ` (${withinCount} other ${withinCount === 1 ? 'test is' : 'tests are'} within range.)` : ''}
          </p>
        </div>
      </div>

      <div className="spotlight-cards">
        {flagged.map((result) => {
          const status = getRangeStatus(result);
          const guide = result.canonicalKey ? markerGuides[result.canonicalKey] : undefined;
          const system = systemForMarker(result.canonicalKey);
          const systemLabel = systemNames[system] ?? 'Body system';
          const selected = result.id === selectedResultId;
          return (
            <button
              key={result.id}
              type="button"
              className={`spotlight-card spotlight-${status} ${selected ? 'spotlight-card-selected' : ''}`}
              onClick={() => onSelectResult(result)}
            >
              <div className="spotlight-card-top">
                <span className="spotlight-system">{systemLabel}</span>
                <span className={`spotlight-pill pill-${status}`}>
                  {status === 'above' ? 'Above range' : status === 'below' ? 'Below range' : (
                    <>
                      <HelpCircle size={12} aria-hidden="true" /> Needs review
                    </>
                  )}
                </span>
              </div>
              <div className="spotlight-card-main">
                <strong>{guide?.plainName ?? result.originalLabel}</strong>
                <span className="spotlight-number">
                  {result.valueText} <small>{result.unit}</small>
                </span>
              </div>
              <div className="spotlight-delta">{distanceSummary(result)}</div>
              <p className="spotlight-explain">{plainAttentionMessage(result)}</p>
              <span className="spotlight-cta">
                See simple breakdown &amp; habits <ArrowRight size={14} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
