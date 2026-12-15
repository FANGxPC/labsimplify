import { useState } from 'react';
import { Activity, Droplet, FlaskConical } from 'lucide-react';
import { markerGuides } from '../../data/markerGuides.en';
import { biologyJourneys, type BiologyVisual } from '../../data/biologyJourneys.en';

const stageIcons = [Activity, Droplet, FlaskConical];

function BiologyMotif({ visual }: { visual: BiologyVisual }) {
  return (
    <svg className={`biology-motif biology-motif-${visual}`} viewBox="0 0 260 126" aria-hidden="true">
      <path className="motif-track" d="M24 64H236" />
      <path className="motif-track-secondary" d="M24 74H236" />
      {visual === 'filter' && <>
        <circle cx="43" cy="69" r="18" className="motif-source" />
        <path d="M35 68c5-10 11-10 16 0s11 10 16 0" className="motif-line" />
        <circle cx="130" cy="69" r="13" className="motif-particle" />
        <path d="M201 43v52m9-52v52m9-52v52" className="motif-filter" />
        <circle cx="224" cy="69" r="5" className="motif-particle" />
      </>}
      {visual === 'enzyme' && <>
        <path d="M29 65c0-18 15-31 34-31 14 0 25 7 30 17-7 3-9 8-9 14s2 11 9 14c-5 10-16 17-30 17-19 0-34-13-34-31Z" className="motif-source" />
        <path d="M114 69c0-11 7-18 16-18s16 7 16 18-7 18-16 18-16-7-16-18Z" className="motif-enzyme" />
        <circle cx="216" cy="69" r="14" className="motif-particle" />
        <circle cx="216" cy="69" r="5" className="motif-core" />
      </>}
      {visual === 'sugar' && <>
        <path d="m43 50 15-9 15 9v18l-15 9-15-9Z" className="motif-sugar" />
        <path d="m120 77 12-7 12 7v14l-12 7-12-7Z" className="motif-sugar" />
        <circle cx="212" cy="65" r="17" className="motif-sample" />
        <circle cx="212" cy="65" r="6" className="motif-particle" />
      </>}
      {visual === 'glycation' && <>
        <circle cx="49" cy="68" r="27" className="motif-cell" />
        <path d="M38 68c5-10 17-10 22 0s17 10 22 0" className="motif-hemoglobin" />
        <circle cx="125" cy="50" r="6" className="motif-sugar" />
        <circle cx="137" cy="81" r="6" className="motif-sugar" />
        <path d="m132 56 1 12" className="motif-attachment" />
        <circle cx="212" cy="68" r="22" className="motif-cell" />
        <path d="M198 68c5-10 17-10 28 0" className="motif-hemoglobin" />
        <circle cx="221" cy="58" r="5" className="motif-sugar" />
      </>}
      {visual === 'oxygen' && <>
        <circle cx="45" cy="67" r="24" className="motif-cell" />
        <path d="M34 67c5-10 17-10 22 0s17 10 22 0" className="motif-hemoglobin" />
        <circle cx="132" cy="67" r="16" className="motif-cell" />
        <circle cx="126" cy="63" r="4" className="motif-oxygen" /><circle cx="138" cy="71" r="4" className="motif-oxygen" />
        <path d="M206 53c8 0 13 7 13 14s-5 14-13 14-13-7-13-14 5-14 13-14Zm21 0c8 0 13 7 13 14s-5 14-13 14" className="motif-hemoglobin" />
      </>}
      {visual === 'immune-cells' && <>
        <circle cx="48" cy="68" r="25" className="motif-cell" />
        <circle cx="48" cy="68" r="11" className="motif-core" />
        <circle cx="131" cy="57" r="13" className="motif-cell" /><circle cx="145" cy="77" r="9" className="motif-cell" /><circle cx="116" cy="82" r="7" className="motif-cell" />
        <circle cx="212" cy="58" r="10" className="motif-cell" /><circle cx="226" cy="75" r="11" className="motif-cell" /><circle cx="201" cy="83" r="7" className="motif-cell" />
      </>}
      {visual === 'platelets' && <>
        <path d="M24 54h212M24 84h212" className="motif-vessel" />
        <path d="M130 54v11m0 8v11" className="motif-gap" />
        <ellipse cx="47" cy="69" rx="10" ry="5" className="motif-cell" /><ellipse cx="78" cy="69" rx="10" ry="5" className="motif-cell" />
        <path d="m118 46 6-4 6 4-1 7-6 3-6-4Zm19 43 6-4 6 4-1 7-6 3-6-4Zm18-37 6-4 6 4-1 7-6 3-6-4Z" className="motif-platelet" />
        <ellipse cx="210" cy="69" rx="10" ry="5" className="motif-cell" />
      </>}
      {visual === 'lipoprotein' && <>
        <circle cx="47" cy="68" r="23" className="motif-particle-shell" />
        <circle cx="38" cy="61" r="6" className="motif-sugar" /><circle cx="55" cy="75" r="6" className="motif-sugar" /><circle cx="48" cy="52" r="4" className="motif-sugar" />
        <circle cx="131" cy="68" r="23" className="motif-particle-shell" />
        <circle cx="122" cy="62" r="6" className="motif-sugar" /><circle cx="139" cy="75" r="6" className="motif-sugar" /><circle cx="133" cy="53" r="4" className="motif-sugar" />
        <circle cx="213" cy="68" r="23" className="motif-particle-shell" />
        <circle cx="204" cy="62" r="6" className="motif-sugar" /><circle cx="221" cy="75" r="6" className="motif-sugar" /><circle cx="215" cy="53" r="4" className="motif-sugar" />
      </>}
    </svg>
  );
}

export function BiologyJourney({ canonicalKey }: { canonicalKey?: string }) {
  const journey = canonicalKey ? biologyJourneys[canonicalKey] : undefined;
  const guide = canonicalKey ? markerGuides[canonicalKey] : undefined;
  const [activeStage, setActiveStage] = useState(0);

  if (!journey) return null;

  const current = journey.stages[activeStage];

  return (
    <section className="biology-journey" aria-labelledby="biology-journey-title">
      <div className="biology-journey-heading">
        <div>
          <h4 id="biology-journey-title">How this test becomes a result</h4>
          <p>{journey.summary}</p>
        </div>
        <span className="biology-scale-label">BODY → SAMPLE → TEST</span>
      </div>
      <BiologyMotif visual={journey.visual} />
      <div className="biology-stages" role="group" aria-label="Explore the steps behind this test">
        {journey.stages.map((stage, index) => {
          const Icon = stageIcons[index];
          return (
            <button
              className={`biology-stage ${activeStage === index ? 'biology-stage-active' : ''}`}
              key={stage.label}
              type="button"
              aria-pressed={activeStage === index}
              onClick={() => setActiveStage(index)}
            >
              <span className="biology-stage-mark"><Icon size={16} aria-hidden="true" /></span>
              <span className="biology-stage-label">{stage.label}</span>
              <strong>{stage.title}</strong>
            </button>
          );
        })}
      </div>
      <div className="biology-stage-detail" aria-live="polite">
        <strong>{current.title}</strong>
        <p>{current.detail}</p>
        {guide && <a href={guide.sourceUrl} target="_blank" rel="noreferrer">Source: {guide.sourceLabel}</a>}
      </div>
    </section>
  );
}
