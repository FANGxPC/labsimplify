import { everydayGuides } from '../../data/everydayGuides.en';
import { markerGuides, systemNames } from '../../data/markerGuides.en';
import { biologyJourneys } from '../../data/biologyJourneys.en';
import { getRangeStatus, systemForMarker, type LabResult } from '../report/model';
import { markerBioReferences } from '../biology/bioApis';

export interface TrustedSourceLink {
  title: string;
  url: string;
  publisher: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources: TrustedSourceLink[];
  mode: 'local' | 'gemini-grounded';
}

export interface PlainReportBrief {
  headline: string;
  reassuringSummary: string;
  keyTakeaways: Array<{ title: string; detail: string; targetResult?: LabResult }>;
  practicalHabits: string[];
  watchSigns: string;
  topQuestions: string[];
  sources: TrustedSourceLink[];
}

const ALLOWED_TRUSTED_HOSTS = [
  'medlineplus.gov',
  'nih.gov',
  'cdc.gov',
  'who.int',
  'kidney.org',
  'heart.org',
  'diabetes.org',
  'mayoclinic.org',
  'clevelandclinic.org',
  'nhs.uk',
  'reactome.org',
  'uniprot.org',
  'rcsb.org',
  'alphafold.ebi.ac.uk',
];

const TRUSTED_TITLE_HINTS = [
  'medlineplus',
  'nih',
  'ncbi',
  'niddk',
  'nhlbi',
  'pubchem',
  'cdc',
  'world health organization',
  'who.int',
  'mayo clinic',
  'mayoclinic',
  'cleveland clinic',
  'clevelandclinic',
  'national kidney foundation',
  'kidney.org',
  'american heart association',
  'heart.org',
  'american diabetes association',
  'diabetes.org',
  'nhs',
  'reactome',
  'uniprot',
  'rcsb',
];

export function isTrustedHost(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_TRUSTED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function isTrustedGroundingTitle(title: string): boolean {
  const lower = title.toLowerCase();
  return TRUSTED_TITLE_HINTS.some((hint) => lower.includes(hint)) || ALLOWED_TRUSTED_HOSTS.some((d) => lower.includes(d));
}

export function getCatalogSourcesForResults(results: LabResult[], activeResult?: LabResult): TrustedSourceLink[] {
  const ordered = [...results].sort((a, b) => {
    const aFlag = getRangeStatus(a) === 'within' ? 1 : 0;
    const bFlag = getRangeStatus(b) === 'within' ? 1 : 0;
    return aFlag - bFlag;
  });
  const candidates: LabResult[] = activeResult
    ? [activeResult, ...ordered.filter((r) => r.id !== activeResult.id)]
    : ordered;

  const seen = new Set<string>();
  const links: TrustedSourceLink[] = [];

  for (const res of candidates) {
    if (!res.canonicalKey) continue;
    const guide = markerGuides[res.canonicalKey];
    if (guide && !seen.has(guide.sourceUrl) && isTrustedHost(guide.sourceUrl)) {
      seen.add(guide.sourceUrl);
      links.push({ title: guide.sourceLabel, url: guide.sourceUrl, publisher: 'MedlinePlus (NIH)' });
    }
    if (links.length >= 4) break;
  }

  if (activeResult?.canonicalKey) {
    const bioRef = markerBioReferences[activeResult.canonicalKey];
    if (bioRef) {
      const reactomeUrl = `https://reactome.org/PathwayBrowser/#/${bioRef.reactomeId}`;
      if (!seen.has(reactomeUrl)) {
        seen.add(reactomeUrl);
        links.push({ title: `Reactome: ${bioRef.reactomeLabel}`, url: reactomeUrl, publisher: 'Reactome' });
      }
    }
  }

  if (!links.length) {
    links.push({
      title: 'MedlinePlus · How to Understand Your Lab Results',
      url: 'https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/',
      publisher: 'MedlinePlus (NIH)',
    });
  }

  return links;
}

export function buildPlainReportBrief(results: LabResult[]): PlainReportBrief {
  const flagged = results.filter((r) => {
    const s = getRangeStatus(r);
    return s === 'above' || s === 'below' || s === 'needs-review';
  });
  const within = results.filter((r) => getRangeStatus(r) === 'within');

  const findFlagged = (key: string) => flagged.find((r) => r.canonicalKey === key);
  const alt = findFlagged('alt');
  const glucose = findFlagged('glucose');
  const hba1c = findFlagged('hba1c');
  const hemoglobin = findFlagged('hemoglobin');
  const ldl = findFlagged('ldl');
  const hdl = findFlagged('hdl');
  const totalChol = findFlagged('total-cholesterol');
  const creatinine = findFlagged('creatinine');
  const egfr = findFlagged('egfr');
  const wbc = findFlagged('wbc');
  const platelets = findFlagged('platelets');

  if (flagged.length === 0) {
    return {
      headline: `All ${within.length} confirmed results sit inside your report’s printed normal bands.`,
      reassuringSummary: within.length
        ? `Nothing on this panel stands out above or below the reference ranges printed on the page (${within.map((r) => markerGuides[r.canonicalKey ?? '']?.plainName ?? r.originalLabel).slice(0, 5).join(', ')}${within.length > 5 ? ', and more' : ''}).`
        : 'Add and confirm your report rows to see an everyday plain-English summary.',
      keyTakeaways: [
        {
          title: 'Overall check looks steady',
          detail: 'All confirmed values fall within your lab’s printed bounds. Your doctor still reads normal labs alongside how you actually feel day-to-day.',
          targetResult: within[0],
        },
      ],
      practicalHabits: [
        'Keep steady hydration, balanced fiber-rich meals, regular sleep, and daily walking before future checkups',
        'Bring any new symptoms or medicines/supplements to your next routine appointment even when numbers are inside range',
      ],
      watchSigns: 'Even when labs are inside printed ranges, let your doctor know if you ever feel unwell, unusually tired, short of breath, or notice new symptoms.',
      topQuestions: [
        'Are there any personal targets for me that are stricter than the standard printed range?',
        'When should I schedule my next routine lab checkup?',
      ],
      sources: getCatalogSourcesForResults(results, within[0]),
    };
  }

  const takeaways: Array<{ title: string; detail: string; targetResult?: LabResult }> = [];
  const habits = new Set<string>();
  const questions = new Set<string>();

  if (glucose || hba1c) {
    const parts: string[] = [];
    if (glucose) parts.push(`Glucose (${glucose.valueText} ${glucose.unit ?? ''}, range ${glucose.referenceLow ?? '—'}–${glucose.referenceHigh ?? '—'})`);
    if (hba1c) parts.push(`HbA1c (${hba1c.valueText}%, range ${hba1c.referenceLow ?? '—'}–${hba1c.referenceHigh ?? '—'})`);
    const highDir = getRangeStatus(glucose ?? hba1c!) === 'above';
    takeaways.push({
      title: 'Blood sugar picture is slightly outside normal',
      detail: highDir
        ? `${parts.join(' and ')} sit above the lab cutoff — showing extra sugar both right at blood draw time (glucose) and averaged over ~3 months (HbA1c). Catching small sugar shifts early is very common and responsive to everyday meal and walking habits.`
        : `${parts.join(' and ')} sit below the printed band — check whether fasting timing or diabetes medicine could explain a lower reading.`,
      targetResult: hba1c ?? glucose,
    });
    everydayGuides.glucose.helpfulHabits.slice(0, 2).forEach((h) => habits.add(h));
    questions.add('Looking at my Glucose and 3-month HbA1c together, am I in a borderline range and what target should I aim for?');
  }

  if (ldl || hdl || totalChol) {
    const cholBits: string[] = [];
    if (ldl) cholBits.push(`LDL "delivery" cholesterol is ${ldl.valueText} ${ldl.unit ?? ''} (${getRangeStatus(ldl)} ${ldl.referenceLow ?? '—'}–${ldl.referenceHigh ?? '—'})`);
    if (hdl) cholBits.push(`HDL "cleanup" cholesterol is ${hdl.valueText} ${hdl.unit ?? ''} (${getRangeStatus(hdl)} ${hdl.referenceLow ?? '—'}–${hdl.referenceHigh ?? '—'})`);
    if (totalChol) cholBits.push(`Total cholesterol is ${totalChol.valueText} ${totalChol.unit ?? ''}`);
    takeaways.push({
      title: 'Heart & blood-vessel cholesterol balance needs attention',
      detail: `${cholBits.join('; ')}. Everyday readers do best looking at the balance: LDL brings extra fat into blood vessels, while HDL sweeps spare cholesterol back to the liver.`,
      targetResult: ldl ?? hdl ?? totalChol,
    });
    everydayGuides.ldl.helpfulHabits.slice(0, 2).forEach((h) => habits.add(h));
    if (hdl) everydayGuides.hdl.helpfulHabits.slice(0, 1).forEach((h) => habits.add(h));
    questions.add('Given my LDL and HDL balance, what food swaps, movement, or follow-up check do you recommend?');
  }

  if (alt) {
    takeaways.push({
      title: `Liver enzyme ALT is ${getRangeStatus(alt) === 'above' ? 'higher' : 'lower'} than range (${alt.valueText} ${alt.unit ?? ''})`,
      detail:
        getRangeStatus(alt) === 'above'
          ? `ALT (printed limit ${alt.referenceLow ?? '—'}–${alt.referenceHigh ?? '—'} ${alt.unit ?? ''}) sits mostly inside liver cells. Gentle bumps often happen from medicines, supplements, stored liver fat, alcohol, or heavy workouts — without causing any pain.`
          : `ALT (${alt.valueText} ${alt.unit ?? ''}) is below the printed interval, which is rarely a symptom concern on its own.`,
      targetResult: alt,
    });
    everydayGuides.alt.helpfulHabits.slice(0, 2).forEach((h) => habits.add(h));
    questions.add('Could any medicine, pain reliever, supplement, or diet factor explain my ALT reading, and when should we recheck?');
  }

  if (hemoglobin) {
    const lowHb = getRangeStatus(hemoglobin) === 'below';
    takeaways.push({
      title: `Oxygen-carrier Hemoglobin is ${lowHb ? 'low' : 'high'} (${hemoglobin.valueText} ${hemoglobin.unit ?? ''})`,
      detail: lowHb
        ? `Hemoglobin (${hemoglobin.referenceLow ?? '—'}–${hemoglobin.referenceHigh ?? '—'} ${hemoglobin.unit ?? ''} printed) carries oxygen inside red blood cells. Being below range can sometimes make you feel more tired, low-energy, or winded on stairs. Doctors commonly check iron (ferritin), vitamin B12, or folate.`
        : `Hemoglobin sits above the printed range — sometimes simply reflecting lower water intake on test day.`,
      targetResult: hemoglobin,
    });
    everydayGuides.hemoglobin.helpfulHabits.slice(0, 2).forEach((h) => habits.add(h));
    questions.add('Should we check iron stores (ferritin), vitamin B12, and folate to see why my hemoglobin is below range?');
  }

  if (creatinine || egfr) {
    const kidneyBit = creatinine ? `Creatinine (${creatinine.valueText} ${creatinine.unit ?? ''})` : `eGFR (${egfr?.valueText} ${egfr?.unit ?? ''})`;
    takeaways.push({
      title: `Kidney filter marker (${kidneyBit}) stepped outside range`,
      detail: 'Doctors read creatinine and eGFR alongside hydration, recent intense workouts, medications/NSAIDs, and urine albumin before drawing conclusions.',
      targetResult: creatinine ?? egfr,
    });
    everydayGuides.creatinine.helpfulHabits.slice(0, 2).forEach((h) => habits.add(h));
    questions.add('Could hydration or daily medicines affect my kidney filter numbers, and should we recheck them?');
  }

  if (wbc || platelets) {
    const bBit = wbc ? `WBC (${wbc.valueText} ${wbc.unit ?? ''})` : `Platelets (${platelets?.valueText} ${platelets?.unit ?? ''})`;
    takeaways.push({
      title: `Blood cell count (${bBit}) is outside range`,
      detail: 'Immune white cells and clotting platelets often shift temporarily around common colds, allergies, inflammation, or iron levels.',
      targetResult: wbc ?? platelets,
    });
    questions.add('Could a recent mild illness or normal variation explain my blood cell count?');
  }

  const accountedKeys = new Set(['alt', 'glucose', 'hba1c', 'hemoglobin', 'ldl', 'hdl', 'total-cholesterol', 'creatinine', 'egfr', 'wbc', 'platelets']);
  flagged
    .filter((r) => !r.canonicalKey || !accountedKeys.has(r.canonicalKey))
    .slice(0, 3)
    .forEach((extra) => {
      const s = getRangeStatus(extra);
      takeaways.push({
        title: `${extra.originalLabel} (${extra.valueText} ${extra.unit ?? ''})`,
        detail: `Marked ${s === 'above' ? 'above' : s === 'below' ? 'below' : 'as needing review vs.'} the printed band (${extra.referenceLow ?? '—'}–${extra.referenceHigh ?? '—'} ${extra.unit ?? ''}). Select it or ask Gemini for a trusted-source explanation.`,
        targetResult: extra,
      });
    });

  const withinNames = within.map((r) => markerGuides[r.canonicalKey ?? '']?.plainName ?? r.originalLabel);
  const reassuringSummary = within.length
    ? `Good news in the rest of your panel: ${within.length} test${within.length === 1 ? ' sits' : 's sit'} inside normal range (${withinNames.join(', ')}). Most mildly out-of-range numbers like these cause no obvious day-to-day discomfort, which is why routine blood tests are helpful — they let you spot trends early with your doctor.`
    : 'Review these highlighted measurements alongside your symptoms and medical history with your clinician.';

  const headline =
    flagged.length === 1
      ? `1 test stands out (${markerGuides[flagged[0].canonicalKey ?? '']?.plainName ?? flagged[0].originalLabel}), while ${within.length} other ${within.length === 1 ? 'test is' : 'tests are'} in range.`
      : `${flagged.length} tests sit outside printed limits across ${takeaways.length} health area${takeaways.length === 1 ? '' : 's'} — while ${within.length} test${within.length === 1 ? ' stays' : 's stay'} in range.`;

  const watchNotes: string[] = [];
  if (hemoglobin && getRangeStatus(hemoglobin) === 'below') watchNotes.push('unusual fatigue, dizziness, shortness of breath, or dark stools');
  if (alt && getRangeStatus(alt) === 'above') watchNotes.push('yellow eyes/skin, dark urine, or upper-right belly pain');
  if (glucose || hba1c) watchNotes.push('extreme thirst or frequent urination');
  if (platelets || wbc) watchNotes.push('unexplained easy bruising, persistent fever, or infections');
  const watchSigns = watchNotes.length
    ? `Mild shifts often feel completely normal day-to-day. Contact a doctor sooner if you ever notice ${watchNotes.join('; ')}, or chest pain/fainting.`
    : 'Most mild lab shifts do not cause noticeable symptoms. Mention any unusual fatigue, dizziness, swelling, pain, or shortness of breath to your doctor.';

  return {
    headline,
    reassuringSummary,
    keyTakeaways: takeaways,
    practicalHabits: Array.from(habits).slice(0, 6),
    watchSigns,
    topQuestions: Array.from(questions).slice(0, 4),
    sources: getCatalogSourcesForResults(results, flagged[0]),
  };
}

function buildVerifiedReportContext(results: LabResult[], includeValues: boolean, activeResult?: LabResult): string {
  const lines = results.map((r) => {
    const status = getRangeStatus(r);
    const sys = systemNames[systemForMarker(r.canonicalKey)] ?? 'Other';
    if (!includeValues) {
      return `- Test name: ${r.originalLabel} (Body system: ${sys})`;
    }
    const interval = r.referenceLow !== undefined && r.referenceHigh !== undefined ? `${r.referenceLow}-${r.referenceHigh} ${r.unit ?? ''}`.trim() : 'not captured';
    return `- ${r.originalLabel}: ${r.valueText} ${r.unit ?? ''} | Report interval: ${interval} | Status vs printed interval: ${status}${r.reportFlag ? ` | Flag: ${r.reportFlag}` : ''} | System: ${sys}`;
  });
  const focusNote = activeResult
    ? `Currently selected test: ${activeResult.originalLabel}${includeValues ? ` (${activeResult.valueText} ${activeResult.unit ?? ''}, status: ${getRangeStatus(activeResult)})` : ''}.`
    : '';
  return `${focusNote}\nReport tests:\n${lines.join('\n')}`;
}

export function answerLocallyFromTrustedCatalog(
  question: string,
  results: LabResult[],
  activeResult?: LabResult,
): { text: string; sources: TrustedSourceLink[] } {
  const q = question.toLowerCase();
  const explicitMatch = results.find(
    (r) =>
      q.includes(r.originalLabel.toLowerCase()) ||
      (r.canonicalKey && q.includes(r.canonicalKey.replace('-', ' '))) ||
      (r.canonicalKey === 'hba1c' && q.includes('a1c')),
  );
  const flagged = results.filter((r) => {
    const s = getRangeStatus(r);
    return s === 'above' || s === 'below';
  });
  const matched = explicitMatch ?? activeResult ?? flagged[0] ?? results[0];

  if (q.includes('glucose') && (q.includes('hba1c') || q.includes('a1c') || q.includes('connect'))) {
    const glucose = results.find((r) => r.canonicalKey === 'glucose');
    const a1c = results.find((r) => r.canonicalKey === 'hba1c');
    return {
      text: [
        `How Glucose and Hemoglobin A1C work together in plain words:`,
        glucose ? `• Blood Glucose (${glucose.valueText} ${glucose.unit ?? ''}, normal printed range ${glucose.referenceLow ?? '—'}–${glucose.referenceHigh ?? '—'}) is like taking a single photo right when your blood was drawn — a recent snack, poor sleep, or coffee creamer can raise it fast.` : '',
        a1c ? `• Hemoglobin A1C (${a1c.valueText} ${a1c.unit ?? ''}, normal printed range ${a1c.referenceLow ?? '—'}–${a1c.referenceHigh ?? '—'}) is your 3-month average movie score — showing how much sugar stuck onto red blood cells over ~90 days.` : '',
        `Helpful everyday habits: a gentle 10–15 minute walk after meals, choosing water over sweet drinks, and pairing carbs with protein or vegetables help smooth both numbers over time.`,
      ].filter(Boolean).join('\n\n'),
      sources: getCatalogSourcesForResults(results, a1c ?? glucose),
    };
  }

  const askingWholePanel = !explicitMatch && !q.includes('selected test');

  if (askingWholePanel && (q.includes('habit') || q.includes('food') || q.includes('eat') || q.includes('diet') || q.includes('lifestyle') || q.includes('do now') || q.includes('lower') || q.includes('improve'))) {
    const brief = buildPlainReportBrief(results);
    return {
      text: [
        `Practical everyday habits linked to what stands out in your report (general wellness info — check medication or supplement changes with your doctor):`,
        ...brief.practicalHabits.map((h) => `• ${h}`),
        `Good things to watch out for: ${brief.watchSigns}`,
      ].join('\n\n'),
      sources: getCatalogSourcesForResults(results, flagged[0] ?? matched),
    };
  }

  if (askingWholePanel && (q.includes('worry') || q.includes('symptom') || q.includes('feel') || q.includes('serious') || q.includes('danger'))) {
    const brief = buildPlainReportBrief(results);
    return {
      text: [
        `${brief.headline}`,
        `${brief.reassuringSummary}`,
        `When to check in sooner: ${brief.watchSigns}`,
        `Remember: Lab tests never tell the whole story without knowing how you feel — bring these exact numbers to your clinician for personalized peace of mind.`,
      ].join('\n\n'),
      sources: getCatalogSourcesForResults(results, flagged[0] ?? matched),
    };
  }

  if (askingWholePanel && (q.includes('question') || q.includes('ask') || q.includes('doctor'))) {
    const brief = buildPlainReportBrief(results);
    return {
      text: [
        `Helpful, concrete questions to bring to your appointment:`,
        ...brief.topQuestions.map((item) => `• “${item}”`),
        `Tip: You can customize and print a tidy 1-page checklist inside the Visit brief tab.`,
      ].join('\n\n'),
      sources: getCatalogSourcesForResults(results, flagged[0] ?? matched),
    };
  }

  if (askingWholePanel && (q.includes('summary') || q.includes('whole report') || q.includes('problem') || q.includes('wrong') || q.includes('attention') || q.includes('stand out') || q.includes('simple word'))) {
    const brief = buildPlainReportBrief(results);
    return {
      text: [
        brief.headline,
        ...brief.keyTakeaways.map((t) => `• ${t.title}: ${t.detail}`),
        brief.reassuringSummary,
      ].join('\n\n'),
      sources: brief.sources,
    };
  }

  if (matched?.canonicalKey && markerGuides[matched.canonicalKey]) {
    const guide = markerGuides[matched.canonicalKey];
    const everyday = everydayGuides[matched.canonicalKey];
    const journey = biologyJourneys[matched.canonicalKey];
    const status = getRangeStatus(matched);
    const intervalStr =
      matched.referenceLow !== undefined && matched.referenceHigh !== undefined
        ? `${matched.referenceLow}–${matched.referenceHigh} ${matched.unit ?? ''}`.trim()
        : 'not captured';
    const statusPhrase =
      status === 'above'
        ? `is above your report's normal range (${intervalStr})`
        : status === 'below'
          ? `is below your report's normal range (${intervalStr})`
          : status === 'within'
            ? `is inside your report's normal range (${intervalStr}) — reassuring!`
            : `needs its printed interval verified`;

    const parts = [
      `${guide.plainName} (${everyday?.nickname ?? ''}): Your value is ${matched.valueText} ${matched.unit ?? ''}, which ${statusPhrase}.`,
      everyday
        ? `In simple words: ${everyday.bodyJob} ${status === 'above' ? everyday.aboveMeaning : status === 'below' ? everyday.belowMeaning : everyday.withinMeaning}`
        : `${guide.simpleExplanation} ${guide.moreContext}`,
      everyday
        ? `Common everyday reasons it shifts:\n${everyday.commonTriggers.slice(0, 4).map((c) => `• ${c}`).join('\n')}`
        : journey
          ? `How it works: ${journey.stages.map((s) => `${s.title} — ${s.detail}`).join(' ')}`
          : '',
      everyday
        ? `Helpful everyday habits & symptoms check:\n• ${everyday.helpfulHabits.slice(0, 2).join('\n• ')}\n\nWhen to check in: ${everyday.watchForSigns}`
        : '',
      everyday
        ? `Questions for your doctor:\n• “${everyday.doctorQuestions[0]}”\n• “${everyday.doctorQuestions[1]}”`
        : '',
    ].filter(Boolean);

    return {
      text: parts.join('\n\n'),
      sources: getCatalogSourcesForResults(results, matched),
    };
  }

  if (matched) {
    const status = getRangeStatus(matched);
    const intervalStr =
      matched.referenceLow !== undefined && matched.referenceHigh !== undefined
        ? `${matched.referenceLow}–${matched.referenceHigh} ${matched.unit ?? ''}`.trim()
        : 'not listed';
    return {
      text: [
        `About ${matched.originalLabel}: Your report shows ${matched.valueText} ${matched.unit ?? ''} (printed range: ${intervalStr}, status: ${status}).`,
        `LabSimplify’s built-in visual guide doesn’t include a custom illustrated breakdown for “${matched.originalLabel}” yet — connect a free Google Gemini key above and click Ask to get a plain-English explanation grounded directly in MedlinePlus, NIH, CDC, and Mayo Clinic.`,
      ].join('\n\n'),
      sources: getCatalogSourcesForResults(results, matched),
    };
  }

  return {
    text: `Ask any plain-language question — like "Explain my whole report in simple words", "What everyday food or habits help?", "Should I worry about any symptoms?", or ask about any specific test name. You can also connect a free Gemini API key for live verified answers from MedlinePlus, NIH, and Mayo Clinic.`,
    sources: getCatalogSourcesForResults(results, matched),
  };
}

interface GeminiCandidate {
  content?: { parts?: Array<{ text?: string }> };
  groundingMetadata?: {
    groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
  };
}

async function runGeminiTrustedRequest(options: {
  apiKey: string;
  systemInstruction: string;
  userPrompt: string;
  results: LabResult[];
  activeResult?: LabResult;
  maxOutputTokens?: number;
  signal?: AbortSignal;
}): Promise<{ text: string; sources: TrustedSourceLink[] }> {
  const { apiKey, systemInstruction, userPrompt, results, activeResult, maxOutputTokens = 700, signal } = options;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens,
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    if (response.status === 400 || response.status === 403) {
      throw new Error('Gemini rejected the API key or request. Check your free Google AI Studio API key and try again.');
    }
    if (response.status === 429) {
      throw new Error('Gemini free-tier rate limit reached. Wait a moment or continue with the verified offline guide.');
    }
    throw new Error(`Gemini request failed (${response.status})${errBody ? ': verify key or connection.' : '.'}`);
  }

  const data = (await response.json()) as { candidates?: GeminiCandidate[] };
  const candidate = data.candidates?.[0];
  const rawText = candidate?.content?.parts?.map((p) => p.text ?? '').join('\n').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try again or rephrase.');
  }

  const groundedSources: TrustedSourceLink[] = [];
  const seenUrls = new Set<string>();
  const chunks = candidate?.groundingMetadata?.groundingChunks ?? [];
  for (const chunk of chunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title?.trim() ?? '';
    if (!uri) continue;
    const trustedDirect = isTrustedHost(uri);
    const trustedRedirect = uri.startsWith('https://vertexaisearch.cloud.google.com/') && isTrustedGroundingTitle(title);
    if ((trustedDirect || trustedRedirect) && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      groundedSources.push({
        title: title || 'Verified trusted medical source',
        url: uri,
        publisher: trustedDirect ? new URL(uri).hostname.replace(/^www\./, '') : title || 'Trusted source',
      });
    }
  }

  const catalogSources = getCatalogSourcesForResults(results, activeResult);
  const combinedSources = [...groundedSources];
  for (const src of catalogSources) {
    if (!seenUrls.has(src.url) && combinedSources.length < 5) {
      seenUrls.add(src.url);
      combinedSources.push(src);
    }
  }

  return {
    text: rawText,
    sources: combinedSources,
  };
}

export async function askGeminiGrounded(options: {
  apiKey: string;
  question: string;
  results: LabResult[];
  activeResult?: LabResult;
  includeValues: boolean;
  signal?: AbortSignal;
}): Promise<{ text: string; sources: TrustedSourceLink[] }> {
  const { apiKey, question, results, activeResult, includeValues, signal } = options;
  const reportContext = buildVerifiedReportContext(results, includeValues, activeResult);

  const systemInstruction = [
    'You are LabSimplify’s plain-language health educator helping everyday people without medical training understand their lab report.',
    'STYLE FOR EVERYDAY READERS:',
    '- Write in warm, simple, clear everyday English (avoid heavy medical jargon; immediately explain any medical term in parentheses).',
    '- Focus on what is genuinely useful for a normal person: what the test actually checks in plain words, everyday triggers (food, sleep, hydration, exercise, supplements/meds), practical daily habits worth asking a doctor about, symptoms to watch for vs reassuring normal context, and concrete doctor-visit questions.',
    'STRICT ZERO-HALLUCINATION & TRUSTED-SITE POLICY:',
    '1. Ground every medical fact ONLY in the confirmed report context provided and verified information retrieved via Google Search from trusted medical sites: medlineplus.gov, nih.gov, cdc.gov, who.int, mayoclinic.org, clevelandclinic.org, kidney.org, heart.org, diabetes.org, nhs.uk.',
    '2. NEVER invent lab numbers, reference ranges, citations, statistics, or URLs. Do NOT write URLs inline.',
    '3. If something cannot be verified from trusted sources or this report, say so honestly instead of guessing.',
    '4. Never diagnose a disease or prescribe treatment; always remind the user to confirm interpretation with their clinician.',
    '5. Keep answers structured with short bullet points (~180–240 words max).',
  ].join('\n');

  const userPrompt = `${reportContext}\n\nUser question: ${question}\n\nSearch trusted medical institutions (prefer site:medlineplus.gov OR site:nih.gov OR site:mayoclinic.org OR site:cdc.gov OR site:clevelandclinic.org) before answering.`;

  return runGeminiTrustedRequest({
    apiKey,
    systemInstruction,
    userPrompt,
    results,
    activeResult,
    maxOutputTokens: 700,
    signal,
  });
}

export async function summarizeReportWithGemini(options: {
  apiKey: string;
  results: LabResult[];
  includeValues: boolean;
  signal?: AbortSignal;
}): Promise<{ text: string; sources: TrustedSourceLink[] }> {
  const { apiKey, results, includeValues, signal } = options;
  const reportContext = buildVerifiedReportContext(results, includeValues);

  const systemInstruction = [
    'You are LabSimplify’s plain-language patient guide summarizing an entire lab panel for an everyday non-medical reader.',
    'OUTPUT FORMAT (short, super easy to skim, warm tone):',
    '1. Big picture (1-2 simple sentences summarizing what stands out and what looks normal/reassuring).',
    '2. What stands out & how tests connect (group related tests like Blood Sugar, Cholesterol, Liver, Blood/Oxygen, Kidneys in plain everyday analogies — no heavy jargon).',
    '3. Practical daily habits & questions to bring to your doctor (concrete, safe lifestyle discussion points).',
    '4. Symptoms note (calmly explain whether mild shifts usually have symptoms and what signs warrant checking in sooner).',
    'STRICT ZERO-HALLUCINATION & TRUSTED-SITE POLICY:',
    '- Use ONLY numbers and ranges explicitly listed in the report context and medical facts retrieved via Google Search from medlineplus.gov, nih.gov, cdc.gov, who.int, mayoclinic.org, clevelandclinic.org, kidney.org, heart.org, diabetes.org, nhs.uk.',
    '- Never diagnose disease, prescribe medication, or invent URLs/citations.',
  ].join('\n');

  const userPrompt = `${reportContext}\n\nSummarize this entire lab report so a normal person understands it effortlessly. Ground explanations using trusted medical sites (site:medlineplus.gov OR site:nih.gov OR site:mayoclinic.org OR site:cdc.gov).`;

  return runGeminiTrustedRequest({
    apiKey,
    systemInstruction,
    userPrompt,
    results,
    maxOutputTokens: 900,
    signal,
  });
}
