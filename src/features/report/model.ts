export type RangeStatus = 'below' | 'within' | 'above' | 'needs-review';
export type SourceKind = 'selectable-text' | 'local-ocr' | 'synthetic-sample' | 'manual-entry';
export type BodySystemId = 'kidney' | 'liver' | 'glucose' | 'blood' | 'circulation' | 'other';

export interface SourceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LabResult {
  id: string;
  reportId: string;
  canonicalKey?: string;
  originalLabel: string;
  valueText: string;
  numericValue?: number;
  unit?: string;
  referenceLow?: number;
  referenceHigh?: number;
  reportFlag?: string;
  sourceText: string;
  sourceBox?: SourceBox;
  pageNumber: number;
  sourceKind: SourceKind;
  confirmed: boolean;
}

export interface ReportVisit {
  id: string;
  fileName: string;
  date: string;
  labName: string;
  fictional: boolean;
  sourceUrl?: string;
  sourceMimeType?: string;
  sourcePages: Array<{ pageNumber: number; text: string; sourceKind: SourceKind }>;
  results: LabResult[];
}

export interface MarkerGuide {
  canonicalKey: string;
  plainName: string;
  simpleExplanation: string;
  moreContext: string;
  sourceLabel: string;
  sourceUrl: string;
  systemId: BodySystemId;
}

export function getRangeStatus(result: LabResult): RangeStatus {
  const { numericValue, referenceLow, referenceHigh } = result;
  if (!result.confirmed || typeof numericValue !== 'number' || !Number.isFinite(numericValue) || typeof referenceLow !== 'number' || !Number.isFinite(referenceLow) || typeof referenceHigh !== 'number' || !Number.isFinite(referenceHigh) || referenceHigh < referenceLow) {
    return 'needs-review';
  }
  if (numericValue < referenceLow) return 'below';
  if (numericValue > referenceHigh) return 'above';
  return 'within';
}

export function systemForMarker(canonicalKey?: string): BodySystemId {
  if (!canonicalKey) return 'other';
  if (canonicalKey === 'creatinine' || canonicalKey === 'egfr') return 'kidney';
  if (canonicalKey === 'alt') return 'liver';
  if (canonicalKey === 'glucose' || canonicalKey === 'hba1c') return 'glucose';
  if (canonicalKey === 'hemoglobin' || canonicalKey === 'wbc' || canonicalKey === 'platelets') return 'blood';
  if (canonicalKey === 'total-cholesterol' || canonicalKey === 'ldl' || canonicalKey === 'hdl') return 'circulation';
  return 'other';
}
