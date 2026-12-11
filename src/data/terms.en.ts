export interface TermDefinition {
  label: string;
  explanation: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface ReportFlagDefinition {
  label: string;
  explanation: string;
}

const unitDefinitions: Record<string, TermDefinition> = {
  'mg/dl': {
    label: 'mg/dL',
    explanation: 'Milligrams per deciliter: the amount of a substance in a set volume of sample. One deciliter is 100 milliliters.',
    sourceLabel: 'MedlinePlus · Cholesterol Levels',
    sourceUrl: 'https://medlineplus.gov/lab-tests/cholesterol-levels/',
  },
  'g/dl': {
    label: 'g/dL',
    explanation: 'Grams per deciliter: the mass of a substance in 100 milliliters of sample.',
    sourceLabel: 'MedlinePlus · Hemoglobin Test',
    sourceUrl: 'https://medlineplus.gov/lab-tests/hemoglobin-test/',
  },
  'u/l': {
    label: 'U/L',
    explanation: 'Units per liter. For ALT, this unit reports the measured enzyme activity in a volume of sample.',
    sourceLabel: 'MedlinePlus · ALT Blood Test',
    sourceUrl: 'https://medlineplus.gov/lab-tests/alt-blood-test/',
  },
  'k/ul': {
    label: 'K/uL',
    explanation: 'Thousands per microliter. It reports a blood cell count in thousands for each microliter of sample.',
    sourceLabel: 'MedlinePlus · White Blood Count (WBC)',
    sourceUrl: 'https://medlineplus.gov/lab-tests/white-blood-count-wbc/',
  },
  'ml/min/1.73m2': {
    label: 'mL/min/1.73m²',
    explanation: 'Milliliters per minute per 1.73 square meters. This is the unit printed with eGFR; the guide above explains what eGFR estimates.',
    sourceLabel: 'MedlinePlus · eGFR and GFR Tests',
    sourceUrl: 'https://medlineplus.gov/lab-tests/estimated-glomerular-filtration-rate-egfr-and-gfr-tests/',
  },
  '%': {
    label: '%',
    explanation: 'Percent means a part out of 100. The A1C guide above explains what this test’s percentage measures.',
    sourceLabel: 'MedlinePlus · Hemoglobin A1C Test',
    sourceUrl: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/',
  },
};

const flagDefinitions: Record<string, ReportFlagDefinition> = {
  h: { label: 'high', explanation: 'This report marks the result as high. The flag does not explain why the result has this label.' },
  high: { label: 'high', explanation: 'This report marks the result as high. The flag does not explain why the result has this label.' },
  l: { label: 'low', explanation: 'This report marks the result as low. The flag does not explain why the result has this label.' },
  low: { label: 'low', explanation: 'This report marks the result as low. The flag does not explain why the result has this label.' },
};

function normalizeUnit(unit: string) {
  return unit.trim().toLowerCase().replace(/[μµ]/g, 'u').replace(/\s+/g, '');
}

export function getUnitDefinition(unit?: string): TermDefinition | undefined {
  return unit ? unitDefinitions[normalizeUnit(unit)] : undefined;
}

export function getReportFlagDefinition(flag?: string): ReportFlagDefinition | undefined {
  return flag ? flagDefinitions[flag.trim().toLowerCase()] : undefined;
}
