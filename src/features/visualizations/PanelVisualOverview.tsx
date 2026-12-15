import { Activity, Droplet, GitCompareArrows, HeartPulse, Sparkles } from 'lucide-react';
import { getRangeStatus, type LabResult, type RangeStatus } from '../report/model';

interface PanelVisualOverviewProps {
  results: LabResult[];
  selectedResultId: string;
  onSelectResult: (result: LabResult) => void;
}

function markerPosition(result: LabResult): number | null {
  const { numericValue, referenceLow, referenceHigh } = result;
  if (
    typeof numericValue !== 'number' ||
    !Number.isFinite(numericValue) ||
    typeof referenceLow !== 'number' ||
    !Number.isFinite(referenceLow) ||
    typeof referenceHigh !== 'number' ||
    !Number.isFinite(referenceHigh) ||
    referenceHigh <= referenceLow
  ) {
    return null;
  }
  const span = referenceHigh - referenceLow;
  const pct = 24 + ((numericValue - referenceLow) / span) * 52;
  return Math.max(4, Math.min(96, pct));
}

function statusOrder(status: RangeStatus): number {
  if (status === 'above') return 0;
  if (status === 'below') return 1;
  if (status === 'needs-review') return 2;
  return 3;
}

function findByKey(results: LabResult[], key: string): LabResult | undefined {
  return results.find((r) => r.canonicalKey === key);
}

export function PanelVisualOverview({ results, selectedResultId, onSelectResult }: PanelVisualOverviewProps) {
  if (!results.length) return null;

  const sorted = [...results].sort((a, b) => statusOrder(getRangeStatus(a)) - statusOrder(getRangeStatus(b)));
  const creatinine = findByKey(results, 'creatinine');
  const egfr = findByKey(results, 'egfr');
  const glucose = findByKey(results, 'glucose');
  const hba1c = findByKey(results, 'hba1c');
  const totalChol = findByKey(results, 'total-cholesterol');
  const ldl = findByKey(results, 'ldl');
  const hdl = findByKey(results, 'hdl');
  const hemoglobin = findByKey(results, 'hemoglobin');
  const wbc = findByKey(results, 'wbc');
  const platelets = findByKey(results, 'platelets');
  const alt = findByKey(results, 'alt');

  const hasKidneyPair = Boolean(creatinine || egfr);
  const hasGlucosePair = Boolean(glucose || hba1c);
  const hasLipidPanel = Boolean(totalChol || ldl || hdl);
  const hasBloodTrio = Boolean(hemoglobin || wbc || platelets);

  const ldlVal = ldl?.numericValue ?? 0;
  const hdlVal = hdl?.numericValue ?? 0;
  const totalVal = totalChol?.numericValue ?? (ldlVal + hdlVal);
  const otherLipidVal = totalVal > ldlVal + hdlVal ? Math.round((totalVal - ldlVal - hdlVal) * 10) / 10 : 0;
  const lipidSum = Math.max(totalVal, ldlVal + hdlVal + otherLipidVal, 1);

  return (
    <section className="panel-visual-overview" aria-labelledby="panel-visual-title">
      <div className="panel-visual-grid">
        <div className="spectrum-card">
          <div className="panel-card-head">
            <div>
              <h2 id="panel-visual-title">Report interval spectrum</h2>
              <p>Every confirmed marker plotted against its own printed reference band. Click any row to inspect its organ and biological mechanism.</p>
            </div>
            <div className="spectrum-band-legend" aria-hidden="true">
              <span className="legend-low">Below</span>
              <span className="legend-in">Printed interval</span>
              <span className="legend-high">Above</span>
            </div>
          </div>

          <div className="spectrum-rows" role="list">
            {sorted.map((result) => {
              const status = getRangeStatus(result);
              const pos = markerPosition(result);
              const selected = result.id === selectedResultId;
              return (
                <button
                  key={result.id}
                  type="button"
                  role="listitem"
                  className={`spectrum-row ${selected ? 'spectrum-row-selected' : ''} spectrum-tone-${status}`}
                  onClick={() => onSelectResult(result)}
                >
                  <span className="spectrum-label">
                    <strong>{result.originalLabel}</strong>
                    <small>{result.referenceLow ?? '—'}–{result.referenceHigh ?? '—'} {result.unit}</small>
                  </span>
                  <span className="spectrum-track-wrap" aria-hidden="true">
                    <span className="spectrum-zone-low" />
                    <span className="spectrum-zone-in" />
                    <span className="spectrum-zone-high" />
                    {pos !== null && <i className={`spectrum-dot dot-tone-${status}`} style={{ left: `${pos}%` }} />}
                  </span>
                  <span className="spectrum-reading">
                    <strong>{result.valueText}</strong>
                    <small>{result.unit}</small>
                    {result.reportFlag && <em className="spectrum-flag">{result.reportFlag}</em>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="connections-card">
          <div className="panel-card-head">
            <div>
              <h2>Connected report visuals</h2>
              <p>How markers found in this report relate biologically inside the body.</p>
            </div>
            <GitCompareArrows size={17} aria-hidden="true" />
          </div>

          <div className="connection-items">
            {hasKidneyPair && (
              <div className="connection-block">
                <div className="connection-title">
                  <Droplet size={15} aria-hidden="true" />
                  <strong>Kidney filtration clearance</strong>
                </div>
                <div className="connection-metrics">
                  {creatinine && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(creatinine)}>
                      <span>Creatinine (blood waste)</span>
                      <strong className={`tone-text-${getRangeStatus(creatinine)}`}>{creatinine.valueText} {creatinine.unit}</strong>
                    </button>
                  )}
                  {egfr && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(egfr)}>
                      <span>eGFR (filter rate estimate)</span>
                      <strong className={`tone-text-${getRangeStatus(egfr)}`}>{egfr.valueText} {egfr.unit}</strong>
                    </button>
                  )}
                </div>
                <p className="connection-note">
                  When kidney filtering slows, creatinine tends to stay higher in blood; non-kidney factors like muscle mass and hydration also affect creatinine.
                </p>
              </div>
            )}

            {hasGlucosePair && (
              <div className="connection-block">
                <div className="connection-title">
                  <Sparkles size={15} aria-hidden="true" />
                  <strong>Blood sugar: today vs. 3-month window</strong>
                </div>
                <div className="connection-metrics">
                  {glucose && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(glucose)}>
                      <span>Sample glucose (snapshot)</span>
                      <strong className={`tone-text-${getRangeStatus(glucose)}`}>{glucose.valueText} {glucose.unit}</strong>
                    </button>
                  )}
                  {hba1c && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(hba1c)}>
                      <span>HbA1c (~3-month average)</span>
                      <strong className={`tone-text-${getRangeStatus(hba1c)}`}>{hba1c.valueText} {hba1c.unit}</strong>
                    </button>
                  )}
                </div>
                <p className="connection-note">
                  Glucose captures sugar at collection time, whereas HbA1c reflects the percentage of hemoglobin carrying attached glucose over ~120 days.
                </p>
              </div>
            )}

            {hasLipidPanel && (
              <div className="connection-block">
                <div className="connection-title">
                  <HeartPulse size={15} aria-hidden="true" />
                  <strong>Cholesterol particle breakdown</strong>
                </div>
                <div className="lipid-bar" aria-label="Proportional breakdown of cholesterol fractions">
                  {ldlVal > 0 && (
                    <span className="lipid-seg lipid-ldl" style={{ width: `${(ldlVal / lipidSum) * 100}%` }} title={`LDL: ${ldl?.valueText} ${ldl?.unit}`}>
                      {(ldlVal / lipidSum) >= 0.18 ? `LDL ${ldl?.valueText}` : ldl?.valueText}
                    </span>
                  )}
                  {hdlVal > 0 && (
                    <span className="lipid-seg lipid-hdl" style={{ width: `${(hdlVal / lipidSum) * 100}%` }} title={`HDL: ${hdl?.valueText} ${hdl?.unit}`}>
                      {(hdlVal / lipidSum) >= 0.18 ? `HDL ${hdl?.valueText}` : hdl?.valueText}
                    </span>
                  )}
                  {otherLipidVal > 0 && (
                    <span className="lipid-seg lipid-other" style={{ width: `${(otherLipidVal / lipidSum) * 100}%` }} title={`Other lipid fraction: ~${otherLipidVal} mg/dL`}>
                      {(otherLipidVal / lipidSum) >= 0.2 ? `Other ${otherLipidVal}` : otherLipidVal}
                    </span>
                  )}
                </div>
                <div className="lipid-legend">
                  {ldlVal > 0 && <span><i className="lipid-dot-ldl" />LDL {ldl?.valueText}</span>}
                  {hdlVal > 0 && <span><i className="lipid-dot-hdl" />HDL {hdl?.valueText}</span>}
                  {otherLipidVal > 0 && <span><i className="lipid-dot-other" />Other fractions ~{otherLipidVal}</span>}
                </div>
                <p className="connection-note">
                  LDL carries cholesterol outward through circulation while HDL transports excess cholesterol back toward the liver.
                  {totalChol ? ` Total cholesterol recorded: ${totalChol.valueText} ${totalChol.unit}.` : ''}
                </p>
              </div>
            )}

            {hasBloodTrio && (
              <div className="connection-block">
                <div className="connection-title">
                  <Activity size={15} aria-hidden="true" />
                  <strong>Circulating blood components</strong>
                </div>
                <div className="connection-metrics">
                  {hemoglobin && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(hemoglobin)}>
                      <span>O₂ carrier (Hb)</span>
                      <strong className={`tone-text-${getRangeStatus(hemoglobin)}`}>{hemoglobin.valueText} {hemoglobin.unit}</strong>
                    </button>
                  )}
                  {wbc && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(wbc)}>
                      <span>Immune patrol (WBC)</span>
                      <strong className={`tone-text-${getRangeStatus(wbc)}`}>{wbc.valueText} {wbc.unit}</strong>
                    </button>
                  )}
                  {platelets && (
                    <button type="button" className="mini-metric" onClick={() => onSelectResult(platelets)}>
                      <span>Clot sealers (Platelets)</span>
                      <strong className={`tone-text-${getRangeStatus(platelets)}`}>{platelets.valueText} {platelets.unit}</strong>
                    </button>
                  )}
                </div>
              </div>
            )}

            {alt && (
              <div className="connection-block">
                <div className="connection-title">
                  <Activity size={15} aria-hidden="true" />
                  <strong>Liver enzyme activity</strong>
                </div>
                <div className="connection-metrics">
                  <button type="button" className="mini-metric" onClick={() => onSelectResult(alt)}>
                    <span>ALT in blood</span>
                    <strong className={`tone-text-${getRangeStatus(alt)}`}>{alt.valueText} {alt.unit}</strong>
                  </button>
                </div>
                <p className="connection-note">
                  ALT works primarily inside liver cells; elevated activity in blood reflects enzyme release into circulation, not a specific diagnosis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
