# LabSimplify Implementation Plan

> **For agentic workers:** Use the available executing-plans or subagent-driven-development skill to implement this plan task by task. Steps use checkbox syntax for tracking.

**Goal:** Build a free, client-only app that turns common lab reports into user-confirmed results, source-linked plain-language guides, useful charts, and clinician-visit questions.

**Architecture:** A React/TypeScript/Vite static application processes documents in the browser. PDF.js extracts text or renders image-only PDF pages; Tesseract.js OCRs images locally; a deterministic parser creates candidate rows; the user confirms them before the app classifies values against the ranges printed in the report or charts trends. Explanations come from a small authored glossary with references, never from an online model.

**Tech Stack:** React, TypeScript, Vite, PDF.js, Tesseract.js, Recharts, Lucide React, Vitest, Testing Library, GitHub Pages.

**Spec:** docs/PRODUCT_SPEC.md

## Global Constraints

- No paid services, APIs, hosted LLMs, API keys, subscriptions, or required custom domains.
- Do not send report content to a server, AI provider, analytics service, or third-party CDN.
- Do not diagnose, recommend treatment, assign a health score, or infer disease from a value.
- Use the reference range printed on the report; do not substitute universal ranges or silently convert units.
- Require user confirmation for all extracted rows before computing statuses, summaries, or charts.
- Use synthetic data in public examples, fixtures, screenshots, and demos.
- Credit third-party software, content sources, datasets, and AI coding assistance in the public submission.
- Meaningful original work must be completed during the hackathon window; the existing Agastya write-up is a reference, not code or a finished submission.

## Review Focus

- Blurry, cropped, rotated, or low-confidence OCR rows must retain their source text and require correction rather than being treated as confirmed values.
- Multi-page and mixed PDFs containing selectable text and scanned pages must preserve page order and clearly identify pages that could not be read.
- Missing, one-sided, non-numeric, or ambiguous ranges and result formats such as “positive,” “negative,” “<”, or “>” must not be assigned a numeric range status by guesswork.
- Trend data with mismatched analytes, units, dates, or unknown report sources must be blocked or visibly qualified.
- Encrypted, corrupt, oversized, or unsupported files must fail locally with an understandable fallback to manual entry and no upload attempt.

## File Structure

- src/app: app shell, routes or views, visual tokens, and global layout.
- src/features/import: file selection, PDF text extraction, local OCR, and progress/error states.
- src/features/report: report types, deterministic extraction, range status, user correction, and session state.
- src/features/guides: authored marker explanations and source links.
- src/features/visualizations: result summaries, range plots, and cautious trend charts.
- src/features/visit-prep: question templates and print layout.
- src/data: synthetic sample report and English marker glossary.
- src/test: shared test setup and synthetic fixtures.
- public/ocr: locally served English OCR data and worker assets with their license notices.
- docs/PRODUCT_SPEC.md: product scope and safety rules.
- docs/superpowers/plans/2026-12-11-labsimplify.md: this execution plan.

---

### Task 1: Create the static app shell

**Files:**
- Create: package.json
- Create: vite.config.ts
- Create: tsconfig.json
- Create: index.html
- Create: src/main.tsx
- Create: src/app/App.tsx
- Create: src/app/theme.css
- Create: src/app/Notice.tsx

**Interfaces:**
- Produces the top-level application shell and a persistent education-only notice.
- The notice states that the app explains report wording and does not diagnose or recommend treatment.

- [ ] Scaffold React + TypeScript + Vite and install only free/open-source dependencies: pdfjs-dist, tesseract.js, recharts, lucide-react, vitest, @testing-library/react, @testing-library/user-event, and jsdom.
- [ ] Build a responsive upload-first shell with a sample-report entry point, visible privacy copy, clear typography, and keyboard-visible focus styles.
- [ ] Keep fonts and icons local or system-provided; do not add analytics or remote font requests.
- [ ] Add a loading, empty, and file-error state before connecting document parsing.
- [ ] Verify with npm run build and npm run dev; confirm the empty state has no console error and no API credential is needed.

### Task 2: Define the report model and range logic

**Files:**
- Create: src/features/report/model.ts
- Create: src/features/report/rangeStatus.ts
- Create: src/features/report/rangeStatus.test.ts
- Create: src/test/fixtures/reports.ts

**Interfaces:**
- LabResult includes id, canonicalKey, originalLabel, valueText, numericValue, unit, referenceLow, referenceHigh, reportFlag, sourceText, sourcePage, labName, confidence, and confirmed.
- ParsedReport includes id, fileName, reportDate, labName, results, and warnings.
- getRangeStatus(result: LabResult): RangeStatus returns below, within, above, not-assessed, or needs-review. It uses only the result’s confirmed printed bounds.

- [ ] Write tests for lower than, equal to, within, equal to, and higher than two-sided bounds.
- [ ] Write tests proving missing bounds, non-numeric values, unconfirmed rows, and unsupported comparators return not-assessed or needs-review.
- [ ] Implement the typed model and pure range-status function without global thresholds or unit conversion.
- [ ] Run the range-status test file and confirm every case passes.

### Task 3: Implement local PDF and image intake

**Files:**
- Create: src/features/import/extractPdf.ts
- Create: src/features/import/extractImage.ts
- Create: src/features/import/importWorker.ts
- Create: src/features/import/importErrors.ts
- Create: src/features/import/importWorker.test.ts
- Create: public/ocr/README.md

**Interfaces:**
- extractPdf(file: File): Promise<PageText[]> extracts selectable text page by page and renders only pages with insufficient text for local OCR.
- extractImage(file: File): Promise<OcrPage> calls one reusable Tesseract worker and returns recognized text plus confidence.
- ImportResult includes ordered pages, detected warnings, and the input file name; it never contains a remote URL.

- [ ] Write tests for selectable PDF text, scanned-page fallback, image OCR confidence, cancellation, and recoverable worker failure using mocked workers.
- [ ] Bundle PDF.js worker files, Tesseract.js worker files, and English model data from their published packages; document versions and licenses in public/ocr/README.md.
- [ ] Configure PDF.js to preserve page order and configure OCR progress without logging recognized text.
- [ ] Enforce a documented file-size and page-count limit with a clear local error; do not silently skip pages.
- [ ] Run the import tests and inspect the browser Network panel: selecting a file must not send its bytes or OCR text to an origin.

### Task 4: Parse rows and let the user correct them

**Files:**
- Create: src/features/report/parseRows.ts
- Create: src/features/report/parseRows.test.ts
- Create: src/features/report/ReviewReport.tsx
- Create: src/features/report/ResultEditor.tsx
- Create: src/features/report/reportSession.ts

**Interfaces:**
- parseRows(pages: PageText[], reportId: string): ParsedReport uses a versioned synonym catalog and deterministic row patterns.
- ReviewReport accepts ParsedReport and onConfirm(report: ParsedReport): void.
- Users can edit or remove a row, mark a row confirmed, enter a row manually, set the report date, and clear the session.

- [ ] Write parser fixture tests for common CBC, metabolic, lipid, and HbA1c rows, including decimal values, units, flags, page boundaries, and missing ranges.
- [ ] Parse test labels using an explicit local synonym table; retain the exact raw source line next to each proposed extraction.
- [ ] Assign confidence from recognizable row structure and OCR confidence; low-confidence fields remain visibly unconfirmed.
- [ ] Implement an editable review table that requires every included row to be confirmed before enabling “Explain my results.”
- [ ] Ensure React state owns the file and parsed text for the current session only; clear-session removes all document-derived state.
- [ ] Run parser and interaction tests; confirm corrections update only the intended field.

### Task 5: Add a small source-linked marker guide

**Files:**
- Create: src/features/guides/markerGuide.ts
- Create: src/data/markerGuides.en.ts
- Create: src/features/guides/GuideCard.tsx
- Create: src/features/guides/markerGuides.test.ts

**Interfaces:**
- MarkerGuide contains canonicalKey, whatItMeasures, whyItMayBeOrdered, contextNotes, sourceLabel, sourceUrl, and reviewedOn.
- getMarkerGuide(canonicalKey: string): MarkerGuide | undefined returns authored content only; it does not call a model or an API.

- [ ] Cover a limited first set: hemoglobin, white blood cells, platelets, glucose, creatinine, eGFR, ALT, total cholesterol, LDL, HDL, and HbA1c.
- [ ] Write short explanations in neutral language; say what a test measures and that the clinician interprets it with history and other results.
- [ ] Link each entry to the relevant MedlinePlus page; paraphrase in original wording and keep source/version review dates.
- [ ] Add tests requiring every guide entry to have a source URL and forbidding empty explanatory fields.
- [ ] Render “No guide yet” for unknown markers instead of generating an explanation.

### Task 6: Build the results overview, range visuals, and cautious trends

**Files:**
- Create: src/features/visualizations/ResultsOverview.tsx
- Create: src/features/visualizations/ReferenceRangePlot.tsx
- Create: src/features/visualizations/TrendChart.tsx
- Create: src/features/visualizations/buildTrendSeries.ts
- Create: src/features/visualizations/buildTrendSeries.test.ts

**Interfaces:**
- ResultsOverview accepts confirmed LabResult[] and shows counts for below, within, above, and needs-review.
- ReferenceRangePlot accepts one confirmed numeric result with numeric low and high bounds; otherwise it renders a text-only status.
- buildTrendSeries(reports: ParsedReport[], canonicalKey: string): TrendSeriesResult returns comparable points or a specific reason the comparison is unavailable.

- [ ] Write tests rejecting unconfirmed rows, mismatched canonical tests, mismatched units, missing dates, and uncertain lab identity from an unqualified trend.
- [ ] Draw a range plot using the report’s actual printed bounds and exact value; always label the values and the report source.
- [ ] Draw trend lines only for compatible confirmed results; show a visible comparison caution when laboratory identity or methods differ.
- [ ] Use labels and icons as well as color; support keyboard navigation, text alternatives, and a readable data table for each chart.
- [ ] Do not show an organ map, disease risk, severity ranking, or overall health score.
- [ ] Run visualization tests with synthetic values and confirm charts do not drop out-of-range results or hide units.

### Task 7: Add visit preparation and sample-report flow

**Files:**
- Create: src/features/visit-prep/buildQuestions.ts
- Create: src/features/visit-prep/buildQuestions.test.ts
- Create: src/features/visit-prep/VisitPrep.tsx
- Create: src/features/visit-prep/print.css
- Create: src/data/sampleReport.ts

**Interfaces:**
- buildQuestions(results: LabResult[]): VisitQuestion[] returns neutral templates based only on confirmed report flags.
- VisitPrep accepts the confirmed report and renders original values, source-range statuses, guide links, and questions.

- [ ] Write tests proving questions are based on confirmed rows and never contain diagnosis or treatment instructions.
- [ ] Add a clearly fictional sample report and mark all sample values as synthetic.
- [ ] Add neutral prompts such as asking what a result means in context or whether follow-up testing is appropriate.
- [ ] Add print styles so the user can choose the browser’s Save as PDF; do not upload or email the result.
- [ ] Run question-builder tests and verify the sample flow can be completed without a personal medical document.

### Task 8: Accessibility, privacy review, deployment, and submission materials

**Files:**
- Modify: README.md
- Modify: docs/PRODUCT_SPEC.md
- Modify: docs/superpowers/plans/2026-12-11-labsimplify.md
- Create: docs/PRIVACY.md
- Create: docs/DEMO_SCRIPT.md
- Create: .github/workflows/pages.yml or configure GitHub Pages to publish a built static branch
- Modify: public/ocr/README.md

**Interfaces:**
- The published app is static and works without credentials, backend, or paid APIs.
- The README lists the real stack, licenses, content sources, limitations, and AI-assisted coding disclosure.

- [ ] Test upload, review, edit, clear, chart, print, keyboard-only navigation, zoom to 200%, and small-screen layout with synthetic reports.
- [ ] Inspect browser requests to verify no report file, OCR output, health values, or analytics event leaves the browser.
- [ ] Add a prominent scope notice and privacy instructions near the upload control, not only in a footer.
- [ ] Build the static app and deploy it to GitHub Pages, which is available for public repositories on GitHub Free.
- [ ] Update acknowledgments with actual library versions, licenses, data/content sources, and AI tools actually used; do not list planned tools as used until they are used.
- [ ] Record a 2–5 minute demo: upload synthetic report, verify OCR, correct one field, inspect range and trend charts, prepare questions, clear data, and explain the limitations.
- [ ] Complete all seven event submission items and submit before Dec 19, 2026, 1:30 PM IST.

## Suggested Build Schedule

- Dec 11: approve scope, create repo, finish static shell and visual direction.
- Dec 12: implement the report model, range logic, and synthetic fixtures.
- Dec 13–14: build PDF/image intake, OCR, and the manual confirmation flow.
- Dec 15: write and source-check the marker guide.
- Dec 16: add range and trend visualizations plus visit-prep output.
- Dec 17: accessibility, privacy, and regression checks; fix failures.
- Dec 18: deploy the demo, capture screenshots, finalize README and demo recording.
- Dec 19: submit with buffer before the 1:30 PM IST deadline.

## Free Resource Notes

- GitHub Pages is available in public repositories on GitHub Free: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Tesseract.js runs in the browser; it recognizes images and does not process PDFs directly, so PDF.js must render scanned PDF pages first: https://github.com/naptha/tesseract.js
- MedlinePlus explains that reference ranges vary, one result is not a complete health picture, and values should be interpreted with clinical context: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
- The FDA’s January 2026 CDS guidance includes functions intended for patients and caregivers; the app must avoid diagnosis/treatment claims and must not treat a disclaimer as a substitute for reviewing intended function: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software
