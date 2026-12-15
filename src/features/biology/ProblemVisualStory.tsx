import { useState } from 'react';
import { HeartHandshake, HelpCircle, MessageSquareText, ShieldAlert, Sparkles } from 'lucide-react';
import { everydayGuides } from '../../data/everydayGuides.en';
import { getRangeStatus, type LabResult } from '../report/model';

interface MarkerStorySpec {
  normalTitle: string;
  normalCaption: string;
  highTitle: string;
  highCaption: string;
  lowTitle: string;
  lowCaption: string;
  defaultDemoSide: 'high' | 'low';
}

const STORY_SPECS: Record<string, MarkerStorySpec> = {
  alt: {
    normalTitle: 'Calm liver cells',
    normalCaption: 'ALT enzymes stay peacefully inside liver cells turning food proteins into energy; very little enters blood.',
    highTitle: 'Extra ALT released into blood',
    highCaption: 'When liver cells get irritated by medicines, supplements, stored fat, or sore muscles, extra ALT leaks into blood.',
    lowTitle: 'Very low ALT in blood',
    lowCaption: 'Almost all ALT remains inside liver cells with minimal spillover.',
    defaultDemoSide: 'high',
  },
  creatinine: {
    normalTitle: 'Smooth kidney cleaning',
    normalCaption: 'Muscles release creatinine steadily and healthy kidney filters wash it out into urine.',
    highTitle: 'More creatinine stays in blood',
    highCaption: 'If filtering slows down — or you are dehydrated or worked out hard — more creatinine stays in blood.',
    lowTitle: 'Less creatinine in blood',
    lowCaption: 'Lower muscle mass or fast filtration leaves less creatinine circulating in blood.',
    defaultDemoSide: 'high',
  },
  egfr: {
    normalTitle: 'Steady kidney filter speed',
    normalCaption: 'Blood moves briskly through tiny kidney filters so everyday waste clears on schedule.',
    highTitle: 'Brisk filtering pace',
    highCaption: 'Estimated clearance is faster than the lower limit.',
    lowTitle: 'Slower filtering pace',
    lowCaption: 'A lower estimate means kidneys may filter waste more slowly from the bloodstream.',
    defaultDemoSide: 'low',
  },
  glucose: {
    normalTitle: 'Smooth sugar energy delivery',
    normalCaption: 'Sugar moves gently from your blood into muscles and organs to power your day.',
    highTitle: 'Extra sugar waiting in blood',
    highCaption: 'More sugar stays floating in blood — often from a recent meal, poor sleep, stress, or slower insulin action.',
    lowTitle: 'Low circulating sugar',
    lowCaption: 'Less quick sugar fuel is floating in blood at test time — common after long fasting.',
    defaultDemoSide: 'high',
  },
  hba1c: {
    normalTitle: 'Light 3-month sugar coating',
    normalCaption: 'Only a typical small share of hemoglobin carries attached sugar over 2–3 months.',
    highTitle: 'More sugar attached over ~3 months',
    highCaption: 'Higher average blood sugar over weeks lets extra glucose stick to red blood cells for ~90 days.',
    lowTitle: 'Very little attached sugar',
    lowCaption: 'A smaller share of hemoglobin picked up glucose over recent months.',
    defaultDemoSide: 'high',
  },
  hemoglobin: {
    normalTitle: 'Oxygen-packed red blood cells',
    normalCaption: 'Red cells carry abundant hemoglobin backpacks to bring oxygen cleanly from lungs to muscles and brain.',
    highTitle: 'Extra hemoglobin payload',
    highCaption: 'More hemoglobin per drop of blood — sometimes simply from dehydration before the blood draw.',
    lowTitle: 'Fewer oxygen backpacks per drop',
    lowCaption: 'Lower hemoglobin means each drop carries less oxygen, which can leave people feeling tired or winded.',
    defaultDemoSide: 'low',
  },
  wbc: {
    normalTitle: 'Balanced immune patrol',
    normalCaption: 'A steady crew of immune patrol cells circulates quietly alongside red blood cells.',
    highTitle: 'Extra immune cells called in',
    highCaption: 'More immune patrol cells enter blood when your body responds to a cold, infection, allergy, or stress.',
    lowTitle: 'Fewer patrol cells floating in blood',
    lowCaption: 'Fewer immune cells are circulating in this tube — doctors review specific white-cell types together.',
    defaultDemoSide: 'high',
  },
  platelets: {
    normalTitle: 'Fast, balanced vessel patch',
    normalCaption: 'Plenty of tiny platelet patches circulate ready to seal small vessel nicks cleanly.',
    highTitle: 'Extra platelet patches in blood',
    highCaption: 'More platelets are circulating — often a temporary reactive rise after inflammation or low iron.',
    lowTitle: 'Fewer platelets to seal nicks',
    lowCaption: 'Fewer clotting patches are floating in blood, so small bruises or cuts can take longer to seal.',
    defaultDemoSide: 'low',
  },
  'total-cholesterol': {
    normalTitle: 'Balanced blood fat mix',
    normalCaption: 'Cholesterol moves in balance between delivery trucks (LDL) and cleanup trucks (HDL).',
    highTitle: 'Higher total cholesterol in blood',
    highCaption: 'Adds LDL and HDL together — check LDL vs. HDL right below it to see which part moved the sum.',
    lowTitle: 'Lower combined cholesterol',
    lowCaption: 'Less total cholesterol is circulating across all fat-carrying particles.',
    defaultDemoSide: 'high',
  },
  ldl: {
    normalTitle: 'Clear blood vessel lining',
    normalCaption: 'LDL delivery trucks drop off needed cholesterol without crowding along artery walls.',
    highTitle: 'Extra LDL lingering along artery walls',
    highCaption: 'More LDL cholesterol particles are circulating in blood, where extra cargo can slowly stick to artery linings over time.',
    lowTitle: 'Light LDL cholesterol traffic',
    lowCaption: 'Very few spare LDL cholesterol particles circulate beyond what cells need.',
    defaultDemoSide: 'high',
  },
  hdl: {
    normalTitle: 'Active cleanup transport',
    normalCaption: 'HDL sweeper particles gather leftover cholesterol off artery walls and haul it back to your liver.',
    highTitle: 'Strong cleanup crew',
    highCaption: 'Abundant HDL sweepers circulate to carry spare cholesterol back toward liver processing.',
    lowTitle: 'Fewer cleanup particles',
    lowCaption: 'Fewer HDL sweepers are circulating to pick up leftover cholesterol from blood vessels.',
    defaultDemoSide: 'low',
  },
};

function SideIllustration({ canonicalKey, variant }: { canonicalKey: string; variant: 'normal' | 'high' | 'low' }) {
  const isNormal = variant === 'normal';
  const isHigh = variant === 'high';

  if (canonicalKey === 'alt') {
    return (
      <svg viewBox="0 0 220 116" className="story-svg" aria-hidden="true">
        <rect x="8" y="8" width="204" height="46" rx="8" fill={isNormal ? '#e7f1ea' : '#f8ece0'} stroke={isNormal ? '#5b927c' : '#c68348'} strokeWidth="1.6" strokeDasharray={isNormal ? undefined : '5 3'} />
        <text x="16" y="24" fontSize="9" fontWeight="700" fill={isNormal ? '#255c4d' : '#7e4d1d'}>Liver cells</text>
        <circle cx="54" cy="36" r="5" fill="#2f7b6b" />
        <circle cx="96" cy="35" r="5" fill="#2f7b6b" />
        <circle cx="142" cy="36" r="5" fill="#2f7b6b" />
        {isNormal && <circle cx="180" cy="34" r="5" fill="#2f7b6b" />}

        <rect x="8" y="66" width="204" height="40" rx="14" fill="#f7e5e2" stroke="#c37b70" strokeWidth="1.6" />
        <text x="16" y="82" fontSize="9" fontWeight="700" fill="#7c423a">Bloodstream</text>
        <ellipse cx="48" cy="94" rx="9" ry="5" fill="#bf695f" />
        <ellipse cx="164" cy="94" rx="9" ry="5" fill="#bf695f" />
        {isNormal ? (
          <circle cx="106" cy="93" r="4" fill="#2f7b6b" />
        ) : (
          <>
            <circle cx="76" cy="93" r="4.5" fill="#c97838" />
            <circle cx="102" cy="89" r="4.5" fill="#c97838" />
            <circle cx="126" cy="95" r="4.5" fill="#c97838" />
            <circle cx="146" cy="88" r="4.5" fill="#c97838" />
            <circle cx="188" cy="93" r="4.5" fill="#c97838" />
            <path d="M96 52v14M138 52v14" stroke="#c97838" strokeWidth="1.8" strokeDasharray="2 2" />
          </>
        )}
      </svg>
    );
  }

  if (canonicalKey === 'creatinine' || canonicalKey === 'egfr') {
    return (
      <svg viewBox="0 0 220 116" className="story-svg" aria-hidden="true">
        <rect x="8" y="8" width="204" height="38" rx="14" fill="#f7e5e2" stroke="#c37b70" strokeWidth="1.6" />
        <text x="16" y="23" fontSize="9" fontWeight="700" fill="#7c423a">Blood flow</text>
        <ellipse cx="45" cy="34" rx="8" ry="4.5" fill="#bf695f" />
        <ellipse cx="172" cy="34" rx="8" ry="4.5" fill="#bf695f" />

        <line x1="20" y1="58" x2="200" y2="58" stroke="#5b8e7b" strokeWidth="2.5" strokeDasharray={isNormal ? '7 5' : '3 7'} />
        <text x="110" y="54" textAnchor="middle" fontSize="8" fontWeight="600" fill="#46695d">Kidney filter mesh</text>

        <rect x="8" y="68" width="204" height="38" rx="12" fill="#e6f0ea" stroke="#4d8a78" strokeWidth="1.6" />
        <text x="16" y="83" fontSize="9" fontWeight="700" fill="#235c4e">Cleared to urine</text>
        {isNormal ? (
          <>
            <circle cx="80" cy="93" r="4.5" fill="#2f7b6b" />
            <circle cx="114" cy="92" r="4.5" fill="#2f7b6b" />
            <circle cx="148" cy="93" r="4.5" fill="#2f7b6b" />
          </>
        ) : isHigh ? (
          <>
            <circle cx="82" cy="33" r="4.5" fill="#c97838" />
            <circle cx="105" cy="34" r="4.5" fill="#c97838" />
            <circle cx="128" cy="33" r="4.5" fill="#c97838" />
            <circle cx="148" cy="35" r="4.5" fill="#c97838" />
            <circle cx="110" cy="93" r="4" fill="#2f7b6b" />
          </>
        ) : (
          <>
            <circle cx="96" cy="93" r="4" fill="#3c7394" />
            <circle cx="136" cy="93" r="4" fill="#3c7394" />
          </>
        )}
      </svg>
    );
  }

  if (canonicalKey === 'glucose' || canonicalKey === 'hba1c') {
    return (
      <svg viewBox="0 0 220 116" className="story-svg" aria-hidden="true">
        <rect x="8" y="10" width="204" height="44" rx="16" fill="#f7e5e2" stroke="#c37b70" strokeWidth="1.6" />
        <text x="16" y="25" fontSize="9" fontWeight="700" fill="#7c423a">
          {canonicalKey === 'hba1c' ? 'Red blood cells (~90 days)' : 'Bloodstream sugar'}
        </text>
        <ellipse cx="70" cy="38" rx="16" ry="9" fill="#c77268" />
        <ellipse cx="148" cy="38" rx="16" ry="9" fill="#c77268" />
        {isNormal ? (
          <>
            <circle cx="66" cy="38" r="3" fill="#f3c477" />
            <circle cx="110" cy="36" r="3.5" fill="#2f7b6b" />
          </>
        ) : isHigh ? (
          <>
            <circle cx="64" cy="36" r="3.5" fill="#f3b659" />
            <circle cx="77" cy="40" r="3.5" fill="#f3b659" />
            <circle cx="141" cy="36" r="3.5" fill="#f3b659" />
            <circle cx="154" cy="40" r="3.5" fill="#f3b659" />
            <circle cx="105" cy="32" r="4" fill="#c97838" />
            <circle cx="116" cy="43" r="4" fill="#c97838" />
            <circle cx="186" cy="36" r="4" fill="#c97838" />
          </>
        ) : (
          <circle cx="110" cy="38" r="3.5" fill="#3c7394" />
        )}

        <rect x="8" y="66" width="204" height="40" rx="8" fill="#e7f0ea" stroke="#62947f" strokeWidth="1.6" />
        <text x="16" y="82" fontSize="9" fontWeight="700" fill="#235c4e">
          {canonicalKey === 'hba1c' ? 'Long-term sugar memory' : 'Body cells using sugar for fuel'}
        </text>
        <rect x="86" y="61" width="16" height="10" rx="2" fill="#2f7b6b" />
        <rect x="132" y="61" width="16" height="10" rx="2" fill="#2f7b6b" />
      </svg>
    );
  }

  if (canonicalKey === 'hemoglobin' || canonicalKey === 'wbc' || canonicalKey === 'platelets') {
    return (
      <svg viewBox="0 0 220 116" className="story-svg" aria-hidden="true">
        <rect x="8" y="14" width="204" height="86" rx="18" fill="#f8e8e5" stroke="#c37b70" strokeWidth="1.6" />
        <text x="18" y="31" fontSize="9" fontWeight="700" fill="#7c423a">
          {canonicalKey === 'hemoglobin' ? 'Oxygen carriers in blood' : canonicalKey === 'wbc' ? 'Immune patrol cells' : 'Platelet vessel seal'}
        </text>
        {canonicalKey === 'hemoglobin' && (
          <>
            {(isNormal ? [48, 92, 136, 178] : isHigh ? [38, 72, 106, 140, 174] : [64, 148]).map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy="64" rx="15" ry="10" fill="#bf6459" />
                <circle cx={cx - 4} cy="64" r="2.5" fill="#ffffff" />
                {variant !== 'low' && <circle cx={cx + 4} cy="64" r="2.5" fill="#ffffff" />}
              </g>
            ))}
          </>
        )}
        {canonicalKey === 'wbc' && (
          <>
            <ellipse cx="48" cy="70" rx="10" ry="6" fill="#c77268" />
            <ellipse cx="176" cy="72" rx="10" ry="6" fill="#c77268" />
            {(isNormal ? [96, 138] : isHigh ? [76, 108, 138, 166] : [112]).map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="66" r="11" fill="#eef5f1" stroke="#5b8b7b" strokeWidth="1.6" />
                <circle cx={cx - 2} cy="65" r="4" fill="#79648e" />
                <circle cx={cx + 3} cy="68" r="3" fill="#79648e" />
              </g>
            ))}
          </>
        )}
        {canonicalKey === 'platelets' && (
          <>
            <line x1="16" y1="88" x2="90" y2="88" stroke="#ba7369" strokeWidth="4" />
            <line x1="130" y1="88" x2="204" y2="88" stroke="#ba7369" strokeWidth="4" />
            {(isNormal ? [98, 108, 118, 104, 114] : isHigh ? [94, 103, 111, 120, 127, 100, 112, 122] : [102, 120]).map((cx, i) => (
              <circle key={i} cx={cx} cy={83 - (i % 2) * 6} r="4.2" fill="#d79e47" />
            ))}
          </>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 116" className="story-svg" aria-hidden="true">
      <rect x="8" y="10" width="204" height="62" rx="14" fill="#f8e8e5" stroke="#c37b70" strokeWidth="1.6" />
      <text x="16" y="26" fontSize="9" fontWeight="700" fill="#7c423a">
        {canonicalKey === 'hdl' ? 'HDL cleanup transport' : 'Cholesterol traffic in artery'}
      </text>
      <rect x="8" y="80" width="204" height="24" rx="6" fill="#ebd6ce" stroke="#ba8c7e" strokeWidth="1.4" />
      <text x="16" y="96" fontSize="9" fontWeight="700" fill="#6d473d">Artery lining</text>

      {canonicalKey === 'hdl' ? (
        <>
          {(isNormal ? [60, 110, 160] : isHigh ? [46, 86, 126, 166] : [110]).map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="52" r="7.5" fill="#2f7b6b" stroke="#fffefa" strokeWidth="1.4" />
              <path d={`M${cx} 68 L${cx} 60`} stroke="#2f7b6b" strokeWidth="1.6" />
            </g>
          ))}
        </>
      ) : (
        <>
          <circle cx="52" cy="48" r="7" fill="#d99a47" stroke="#996023" strokeWidth="1.4" />
          <circle cx="164" cy="46" r="6.5" fill="#2f7b6b" stroke="#fffefa" strokeWidth="1.4" />
          {!isNormal && isHigh && (
            <>
              <circle cx="88" cy="64" r="7.5" fill="#c97838" stroke="#854b18" strokeWidth="1.4" />
              <circle cx="114" cy="65" r="7.5" fill="#c97838" stroke="#854b18" strokeWidth="1.4" />
              <circle cx="138" cy="63" r="7.5" fill="#c97838" stroke="#854b18" strokeWidth="1.4" />
            </>
          )}
        </>
      )}
    </svg>
  );
}

export function ProblemVisualStory({ result }: { result: LabResult }) {
  const key = result.canonicalKey;
  const spec = key ? STORY_SPECS[key] : undefined;
  const everyday = key ? everydayGuides[key] : undefined;
  const status = getRangeStatus(result);

  const [previewSide, setPreviewSide] = useState<'high' | 'low'>(spec?.defaultDemoSide ?? 'high');

  if (!key || !spec) return null;

  const activeVariant: 'high' | 'low' =
    status === 'above' ? 'high' : status === 'below' ? 'low' : previewSide;

  const rightTitle =
    status === 'within'
      ? activeVariant === 'high'
        ? `If it goes above range (${spec.highTitle.toLowerCase()})`
        : `If it goes below range (${spec.lowTitle.toLowerCase()})`
      : status === 'above'
        ? `Your report (${result.valueText} ${result.unit ?? ''}): ${spec.highTitle}`
        : `Your report (${result.valueText} ${result.unit ?? ''}): ${spec.lowTitle}`;

  const rightCaption = activeVariant === 'high' ? spec.highCaption : spec.lowCaption;

  return (
    <div className="problem-story">
      <div className="story-compare-grid">
        <div className="story-panel story-panel-normal">
          <div className="story-panel-badge badge-normal">Inside normal range</div>
          <strong>{spec.normalTitle}</strong>
          <SideIllustration canonicalKey={key} variant="normal" />
          <p>{spec.normalCaption}</p>
        </div>

        <div className={`story-panel story-panel-${activeVariant} ${status !== 'within' ? 'story-panel-active-report' : ''}`}>
          <div className={`story-panel-badge badge-${activeVariant}`}>
            {status === 'within' ? 'Explore out-of-range' : status === 'above' ? 'Your report: Above range' : 'Your report: Below range'}
          </div>
          <strong>{rightTitle}</strong>
          <SideIllustration canonicalKey={key} variant={activeVariant} />
          <p>{rightCaption}</p>
          {status === 'within' && (
            <div className="story-preview-switch">
              <button
                type="button"
                className={previewSide === 'high' ? 'active' : ''}
                onClick={() => setPreviewSide('high')}
              >
                Preview High
              </button>
              <button
                type="button"
                className={previewSide === 'low' ? 'active' : ''}
                onClick={() => setPreviewSide('low')}
              >
                Preview Low
              </button>
            </div>
          )}
        </div>
      </div>

      {everyday && (
        <>
          <div className="story-factors">
            <div className="story-section-head">
              <Sparkles size={14} aria-hidden="true" />
              <strong>Common everyday things that can shift this result</strong>
              <span>General context — not a diagnosis</span>
            </div>
            <ul className="story-bullets">
              {everyday.commonTriggers.map((trigger) => (
                <li key={trigger}>{trigger}</li>
              ))}
            </ul>
          </div>

          <div className="story-habits">
            <div className="story-section-head">
              <HeartHandshake size={14} aria-hidden="true" />
              <strong>Useful everyday habits &amp; next steps to discuss</strong>
              <span>Wellness basics — confirm with doctor</span>
            </div>
            <ul className="story-bullets">
              {everyday.helpfulHabits.map((habit) => (
                <li key={habit}>{habit}</li>
              ))}
            </ul>
            <div className="story-watch-note">
              <ShieldAlert size={14} aria-hidden="true" />
              <span><strong>Symptoms check:</strong> {everyday.watchForSigns}</span>
            </div>
          </div>

          <div className="story-questions">
            <div className="story-section-head">
              <MessageSquareText size={14} aria-hidden="true" />
              <strong>Helpful questions to ask your doctor</strong>
            </div>
            <ul>
              {everyday.doctorQuestions.map((q) => (
                <li key={q}><HelpCircle size={13} aria-hidden="true" /><span>{q}</span></li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
