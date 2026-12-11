import { createWorker, OEM } from 'tesseract.js';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { LabResult, ReportVisit, SourceKind } from '../report/model';

export interface ExtractProgress {
  message: string;
  percent: number;
}

interface ExtractedPage {
  pageNumber: number;
  text: string;
  sourceKind: SourceKind;
}

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_PDF_PAGES = 15;
const BASE = import.meta.env.BASE_URL;

function makeOcrWorker(onProgress: (progress: ExtractProgress) => void) {
  return createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: `${BASE}ocr/worker.min.js`,
    corePath: `${BASE}ocr/tesseract-core-lstm.wasm.js`,
    langPath: `${BASE}ocr`,
    gzip: true,
    cacheMethod: 'none',
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      if (status === 'recognizing text') onProgress({ message: 'Reading scanned text in this browser', percent: Math.round(progress * 100) });
    },
  });
}

function groupPdfText(items: Array<{ str?: string; transform?: number[]; width?: number }>): string {
  const lines = new Map<number, Array<{ x: number; text: string }>>();
  for (const item of items) {
    if (!item.str?.trim() || !item.transform) continue;
    const y = Math.round(item.transform[5] / 2) * 2;
    const line = lines.get(y) ?? [];
    line.push({ x: item.transform[4], text: item.str.trim() });
    lines.set(y, line);
  }
  return [...lines.entries()]
    .sort(([a], [b]) => b - a)
    .map(([, line]) => line.sort((a, b) => a.x - b.x).map((part) => part.text).join(' '))
    .filter(Boolean)
    .join('\n');
}

async function readImage(file: File, pageNumber: number, onProgress: (progress: ExtractProgress) => void): Promise<ExtractedPage> {
  const worker = await makeOcrWorker(onProgress);
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1.7, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser could not open a local canvas for OCR. Try adding the test rows manually.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    onProgress({ message: 'Reading the image on this device', percent: 10 });
    const { data } = await worker.recognize(canvas);
    return { pageNumber, text: data.text, sourceKind: 'local-ocr' };
  } finally {
    await worker.terminate();
  }
}

async function readPdf(file: File, onProgress: (progress: ExtractProgress) => void): Promise<ExtractedPage[]> {
  GlobalWorkerOptions.workerSrc = `${BASE}pdf.worker.min.mjs`;
  const loadingTask = getDocument({ data: await file.arrayBuffer() });
  const pdf = await loadingTask.promise;
  if (pdf.numPages > MAX_PDF_PAGES) {
    await loadingTask.destroy();
    throw new Error(`This PDF has ${pdf.numPages} pages. For this prototype, choose a PDF with ${MAX_PDF_PAGES} pages or fewer, or add the key results manually.`);
  }

  const pages: ExtractedPage[] = [];
  let ocrWorker: Awaited<ReturnType<typeof makeOcrWorker>> | undefined;
  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = groupPdfText(content.items as Array<{ str?: string; transform?: number[]; width?: number }>);
      if (text.replace(/\s/g, '').length >= 20) {
        pages.push({ pageNumber, text, sourceKind: 'selectable-text' });
      } else {
        if (!ocrWorker) ocrWorker = await makeOcrWorker(onProgress);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d');
        if (!context) throw new Error(`Page ${pageNumber} could not be prepared for local OCR.`);
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        const result = await ocrWorker.recognize(canvas);
        pages.push({ pageNumber, text: result.data.text, sourceKind: 'local-ocr' });
      }
      onProgress({ message: `Reading page ${pageNumber} of ${pdf.numPages} in this browser`, percent: Math.round((pageNumber / pdf.numPages) * 100) });
    }
  } finally {
    await ocrWorker?.terminate();
    await loadingTask.destroy();
  }
  return pages;
}

function canonicalize(label: string): string | undefined {
  const key = label.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (['creatinine', 'serumcreatinine', 'bloodcreatinine'].includes(key)) return 'creatinine';
  if (['alt', 'alaninetransaminase', 'sgpt'].includes(key)) return 'alt';
  if (['glucose', 'bloodglucose', 'fastingglucose'].includes(key)) return 'glucose';
  if (['hba1c', 'hemoglobina1c', 'glycatedhemoglobin', 'glycohemoglobin'].includes(key)) return 'hba1c';
  if (['egfr', 'estimatedgfr'].includes(key)) return 'egfr';
  if (['hemoglobin', 'haemoglobin', 'hgb'].includes(key)) return 'hemoglobin';
  if (['wbc', 'whitebloodcells', 'whitebloodcellcount'].includes(key)) return 'wbc';
  if (['platelets', 'plateletcount'].includes(key)) return 'platelets';
  return undefined;
}

function parseRows(pages: ExtractedPage[], reportId: string): LabResult[] {
  const rows: LabResult[] = [];
  const rowPattern = /^([A-Za-z][A-Za-z0-9 ()/%-]{1,42}?)\s+([<>]?\s*\d+(?:[.,]\d+)?)\s*([A-Za-z%µμ/0-9^._-]+)\s+(?:(?:ref(?:erence)?(?:\s+(?:interval|range))?\s*:?\s*))?([<>]?\s*\d+(?:[.,]\d+)?)\s*(?:-|–|—|to)\s*([<>]?\s*\d+(?:[.,]\d+)?)(?:\s+(H|L|High|Low))?$/i;
  for (const page of pages) {
    for (const line of page.text.split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean)) {
      const match = line.replace(/\s+/g, ' ').match(rowPattern);
      if (!match) continue;
      const label = match[1].trim().replace(/\s+(?:ref(?:erence)?|range)$/i, '');
      const number = (value: string) => Number(value.replace(',', '.').replace(/[<>\s]/g, ''));
      const valueText = match[2].replace(/\s/g, '');
      rows.push({
        id: `${reportId}-${rows.length + 1}`,
        reportId,
        canonicalKey: canonicalize(label),
        originalLabel: label,
        valueText,
        numericValue: /^[<>]/.test(valueText) ? undefined : number(valueText),
        unit: match[3],
        referenceLow: /^[<>]/.test(match[4]) ? undefined : number(match[4]),
        referenceHigh: /^[<>]/.test(match[5]) ? undefined : number(match[5]),
        reportFlag: match[6],
        sourceText: line,
        pageNumber: page.pageNumber,
        sourceKind: page.sourceKind,
        confirmed: false,
      });
    }
  }
  return rows;
}

export async function extractDocument(file: File, onProgress: (progress: ExtractProgress) => void): Promise<ReportVisit> {
  if (file.size > MAX_FILE_BYTES) throw new Error('This file is over 15 MB. Choose a smaller report or add the rows manually. The file has not been uploaded.');
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = /^image\/(jpeg|png|webp)$/i.test(file.type);
  if (!isPdf && !isImage) throw new Error('Choose a PDF, JPG, PNG, or WebP report. The file has not been uploaded.');
  onProgress({ message: 'Opening the document in this browser', percent: 2 });
  const pages = isPdf ? await readPdf(file, onProgress) : [await readImage(file, 1, onProgress)];
  const id = `report-${Date.now()}`;
  const parsedResults = parseRows(pages, id);
  // Only ISO dates are unambiguous across locales. The review screen lets the user set other formats.
  const dateMatch = pages.map((page) => page.text.match(/(?:collection|collected|report|date)\s*(?:date)?\s*[:#-]?\s*(\d{4}-\d{2}-\d{2})/i)).find(Boolean);
  const normalizedDate = dateMatch?.[1] ?? '';
  const labMatch = pages.map((page) => page.text.match(/(?:lab(?:oratory)?\s*name)\s*[:#-]\s*(.+)/i)).find(Boolean);
  return {
    id,
    fileName: file.name,
    date: normalizedDate,
    labName: labMatch?.[1]?.trim() ?? 'Lab name not recognized',
    fictional: false,
    sourcePages: pages.map((page) => ({ pageNumber: page.pageNumber, text: page.text, sourceKind: page.sourceKind })),
    results: parsedResults,
  };
}

export function makeManualResult(reportId: string): LabResult {
  const id = `${reportId}-manual-${Date.now()}`;
  return {
    id, reportId, originalLabel: '', valueText: '', sourceText: 'Added by you', pageNumber: 0,
    sourceKind: 'manual-entry', confirmed: false,
  };
}
