# LabSimplify Implementation Plan

> **For agentic workers:** Use the available executing-plans or subagent-driven-development skill to implement this plan task by task. Steps use checkbox syntax for tracking.

**Goal:** Build a free, client-only app that helps a non-specialist understand a common lab report: what supported tests measure, what the document says, where values came from, how matching results compare over time, and what questions to take to a clinician. Use the 3D body-system map and charts to make the confirmed report easier to explore.

**Architecture:** A React/TypeScript/Vite static application processes documents in the browser. PDF.js extracts text or renders image-only PDF pages; Tesseract.js OCRs images locally; both retain word positions for source tracing. A deterministic parser creates candidate rows with source anchors; the user confirms them before the app classifies values against ranges printed in the report. A reviewed marker-to-body-system catalog drives a Three.js body map; selecting a system filters results, opens its source-linked guide, and lets the user follow each confirmed value back to its report row. Charts, exact “What changed” summaries for compatible reports, and a 2D accessible list complete the views.

**Current Tech Stack:** React, TypeScript, Vite, Three.js, PDF.js, Tesseract.js, Recharts, Lucide React, and Python ReportLab/Pillow for regenerating the fictional PDFs. GitHub Pages remains a deployment target. Automated testing packages were omitted under the active instruction not to add or run tests unless requested.

**Current implementation status:** local demo and exact-match source-row outline checkpoint are working on `codex/labsimplify-prototype`. See [README](../../../README.md) and [BUILD_LOG](../../BUILD_LOG.md) for what is implemented and what remains. The initial plan describes the desired full prototype; incomplete items remain open.

**Spec:** docs/PRODUCT_SPEC.md

## Global Constraints

- No paid services, APIs, hosted LLMs, API keys, subscriptions, or required custom domains.
- Do not send report content to a server, AI provider, analytics service, or third-party CDN.
- Do not diagnose, recommend treatment, assign a health score, or infer disease from a value.
- Use the reference range printed on the report; do not substitute universal ranges or silently convert units.
- Require user confirmation for all extracted rows before computing statuses, summaries, or charts.
- Use synthetic data in public examples, fixtures, screenshots, and demos.
- A body highlight means “this test is associated with this system,” never “this organ is diseased” or “this result identifies a problem location.”
- Every 3D asset must have a verified redistribution license and required attribution. Exclude meshes with non-commercial-only terms; keep code and asset licenses clearly separated.
- Credit third-party software, content sources, datasets, and AI coding assistance in the public submission.
- Meaningful original work must be completed during the hackathon window; the existing Agastya write-up is a reference, not code or a finished submission.

## Review Focus

- Blurry, cropped, rotated, or low-confidence OCR rows must retain their source text and require correction rather than being treated as confirmed values.
- Multi-page and mixed PDFs containing selectable text and scanned pages must preserve page order and clearly identify pages that could not be read.
- Missing, one-sided, non-numeric, or ambiguous ranges and result formats such as “positive,” “negative,” “<”, or “>” must not be assigned a numeric range status by guesswork.
- Trend data with mismatched analytes, units, dates, or unknown report sources must be blocked or visibly qualified.
- Unknown, unconfirmed, or unmapped results must not highlight a 3D region; the system list and 3D view must always agree.
- Encrypted, corrupt, oversized, or unsupported files must fail locally with an understandable fallback to manual entry and no upload attempt.

## File Structure

- src/app: app shell, routes or views, visual tokens, and global layout.
- src/features/import: file selection, positioned PDF text extraction, local OCR, and progress/error states.
- src/features/report: report types, deterministic extraction, source anchors and evidence panel, range status, user correction, and session state.
- src/features/guides: two-level plain-language marker explanations, term help for supported abbreviations/units/flags, and source links.
- src/features/visualizations: result summaries, range plots, and cautious trend charts.
- src/features/body-map: the Three.js scene, test-to-system mappings, selection behavior, and accessible 2D fallback.
- src/features/visit-prep: question templates and print layout.
- src/data: synthetic sample report pack and English marker glossary.
- public/demo: two fictional report PDFs, one with selectable text and one image-based to exercise the OCR path.
- public/models: optimized, locally served 3D atlas assets only after license review.
- docs/ASSET_CREDITS.md: per-asset attribution, source, and license.
- src/test: reserved for synthetic fixtures if automated tests are later requested.
- public/ocr: locally served English OCR data and worker assets with their license notices.
- docs/PRODUCT_SPEC.md: product scope and safety rules.
- docs/superpowers/plans/2026-12-11-labsimplify.md: this execution plan.
- docs/HACKATHON_ALIGNMENT.md: track fit, judging evidence, eligibility, disclosure, and deadline checklist.
- docs/DEVPOST_SUBMISSION.md: all seven submission fields, clearly marked as draft until the app exists.
- docs/DEMO_SCRIPT.md: timed walkthrough for the working prototype.
- docs/BUILD_LOG.md: dated records of actual work completed during the event window.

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
- [ ] Build a responsive upload-first shell with a one-click fictional sample-case entry point, visible privacy copy, clear typography, and keyboard-visible focus styles.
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
- LabResult includes id, canonicalKey, originalLabel, valueText, numericValue, unit, referenceLow, referenceHigh, reportFlag, sourceText, optional sourceAnchor, labName, parserReviewState, and confirmed.
- ParserReviewState is clear or needs-review; it describes extraction quality, not medical confidence.
- ParsedReport includes id, fileName, reportDate, labName, results, and warnings.
- getRangeStatus(result: LabResult): RangeStatus returns below, within, above, or needs-review. It uses only the result’s confirmed printed bounds.
- PageText includes pageNumber, text, source kind, and positioned tokens; source kind is selectable-pdf-text or local-ocr.
- SourceAnchor includes pageNumber, exact source quote, source kind, and an optional normalized page bounding box. Never fabricate a bounding box when token matching fails.

- [ ] Write the failing tests getRangeStatus_returnsBelowJustUnderLowerBound, getRangeStatus_returnsWithinAtBothBounds, and getRangeStatus_returnsAboveJustOverUpperBound; assert the exact statuses below, within, and above.
- [ ] Write the failing tests getRangeStatus_requiresConfirmation, getRangeStatus_marksMissingBoundsForReview, getRangeStatus_marksNonNumericValuesForReview, and getRangeStatus_marksUnsupportedComparatorsForReview; assert needs-review in every case.
- [ ] Implement the typed model and pure range-status function without global thresholds or unit conversion.
- [ ] Run the range-status test file and confirm every case passes.

### Task 3: Implement local PDF and image intake

**Files:**
- Create: src/features/import/extractPdf.ts
- Create: src/features/import/extractImage.ts
- Create: src/features/import/importWorker.ts
- Create: src/features/import/importErrors.ts
- Create: src/features/import/importWorker.test.ts
- Create: src/features/import/pageTokens.ts
- Create: public/ocr/README.md

**Interfaces:**
- extractPdf(file: File): Promise<PageText[]> extracts selectable text page by page with text-item positions and renders only pages with insufficient text for local OCR.
- extractImage(file: File): Promise<OcrPage> calls one reusable Tesseract worker and returns recognized text plus word bounding boxes; internal confidence helps decide which fields need review but is not presented as a medical confidence score.
- ImportResult includes ordered pages, detected warnings, and the input file name; it never contains a remote URL.

- [ ] Write the failing tests extractPdf_preservesPageOrderAndTextPositions, extractPdf_ocrOnlyPagesWithoutSelectableText, extractImage_returnsWordBounds, and importWorker_returnsLocalErrorsForUnsupportedFiles; assert ordered text, usable source coordinates, OCR only for scanned pages, and a recoverable error with no remote upload.
- [ ] Bundle PDF.js worker files, Tesseract.js worker files, and English model data from their published packages; document versions and licenses in public/ocr/README.md.
- [ ] Configure PDF.js to preserve page order and configure OCR progress without logging recognized text.
- [ ] Enforce MAX_FILE_BYTES = 15 * 1024 * 1024 and MAX_PDF_PAGES = 15 with a clear local error and manual-entry fallback; do not silently skip pages.
- [ ] Run the import tests and inspect the browser Network panel: selecting a file must not send its bytes or OCR text to an origin.

### Task 4: Parse rows and let the user correct them

**Files:**
- Create: src/features/report/parseRows.ts
- Create: src/features/report/parseRows.test.ts
- Create: src/features/report/ReviewReport.tsx
- Create: src/features/report/ResultEditor.tsx
- Create: src/features/report/ResultEvidencePanel.tsx
- Create: src/features/report/reportSession.ts

**Interfaces:**
- parseRows(pages: PageText[], reportId: string): ParsedReport uses a versioned synonym catalog and deterministic row patterns.
- ReviewReport accepts ParsedReport and onConfirm(report: ParsedReport): void.
- Users can edit or remove a row, mark a row confirmed, enter a row manually, set the report date, open the original source page, and clear the session.

- [ ] Write the failing tests parseRows_readsValueUnitAndPrintedRange, parseRows_preservesOriginalSourceLine, parseRows_handlesDecimalAndFlag, and parseRows_marksAmbiguousOrMissingRangeForReview; assert exact parsed fields and parserReviewState for each synthetic fixture.
- [ ] Parse test labels using an explicit local synonym table; retain the exact raw source line next to each proposed extraction.
- [x] Attach an optional source box only when the normalized parsed source line matches exactly one positioned PDF/OCR line; missing or repeated matches keep the exact quote and page number with no box coordinates.
- [ ] Derive parser review state from recognizable row structure and OCR signal; low-confidence fields remain visibly unconfirmed and no numeric confidence percentage is shown to users.
- [x] Build “Where this came from” so selecting a result opens its source page and outlines only a unique verified source box. Keep the quoted line visible beside the page.
- [ ] Implement an editable review table that requires every included row to be confirmed before enabling “Explain my results.”
- [ ] Ensure React state owns the file and parsed text for the current session only; clear-session removes all document-derived state.
- [ ] Write the failing interaction tests reviewReport_blocksUnconfirmedRows, resultEditor_changesOnlySelectedField, resultEvidence_opensMatchedSourceRow, resultEvidence_showsQuoteWhenBoundsUnavailable, reviewReport_allowsManualEntry, and clearSession_removesFileAndParsedData; assert source traceability, safe fallback, and removal of all report data after clearing.
- [ ] Run parser and interaction tests; confirm corrections update only the intended field.

### Task 5: Add a small source-linked marker guide

**Files:**
- Create: src/features/guides/markerGuide.ts
- Create: src/data/markerGuides.en.ts
- Create: src/data/terms.en.ts
- Create: src/features/guides/GuideCard.tsx
- Create: src/features/guides/TermHelp.tsx
- Create: src/features/guides/markerGuides.test.ts

**Interfaces:**
- MarkerGuide contains canonicalKey, plainName, simpleExplanation, whatItMeasures, whyItMayBeOrdered, contextNotes, sourceLabel, sourceUrl, reviewedOn, and relatedSystemIds. relatedSystemIds is reviewed authored content, not model-generated inference.
- TermDefinition contains the exact supported abbreviation, unit, or report label, a plain-language explanation, and its source. Unknown terms return undefined and stay unexpanded.
- getMarkerGuide(canonicalKey: string): MarkerGuide | undefined returns authored content only; it does not call a model or an API.

- [x] Cover the first eight source-linked markers: hemoglobin, white blood cells, platelets, glucose, creatinine, eGFR, ALT, and HbA1c. Cholesterol guides remain future scope.
- [ ] Add explanations only for abbreviations and units present in the supported guides and demo reports; preserve each report’s original unit and never convert it.
- [ ] Write short explanations in neutral language; say what a test measures and that the clinician interprets it with history and other results.
- [ ] Default each guide to a one-sentence everyday explanation and make longer context an explicit “More context” action.
- [ ] Link each entry to the relevant MedlinePlus page; paraphrase in original wording and keep source/version review dates.
- [ ] Add tests that known terms resolve to reviewed definitions and unknown abbreviations/units render without a guessed expansion.
- [ ] Write the failing tests getMarkerGuide_returnsKnownAuthoredEntry, getMarkerGuide_returnsUndefinedForUnknownMarker, and markerGuides_haveSourceAndReviewDate; assert no guide is invented for an unsupported marker and all shipped entries have a source URL and review date.
- [ ] Render “No guide yet” for unknown markers instead of generating an explanation.

### Task 6: Build the 3D body-system explorer and results visualizations

**Files:**
- Create: src/features/body-map/BodySystemMap.tsx
- Create: src/features/body-map/BodySystemList.tsx
- Create: src/features/body-map/systemMap.ts
- Create: src/features/body-map/systemMap.test.ts
- Create: src/features/visualizations/ResultsOverview.tsx
- Create: src/features/visualizations/ReferenceRangePlot.tsx
- Create: src/features/visualizations/TrendChart.tsx
- Create: src/features/visualizations/buildTrendSeries.ts
- Create: src/features/visualizations/buildTrendSeries.test.ts
- Create: src/features/visualizations/buildChangeSummary.ts
- Create: src/features/visualizations/buildChangeSummary.test.ts
- Create: docs/ASSET_CREDITS.md
- Create: public/models/body-atlas.glb only if selected source assets pass per-file license review

**Interfaces:**
- bodySystemsForResults(results: LabResult[]): BodySystemState[] derives only system IDs explicitly present in confirmed marker guides.
- BodySystemMap accepts BodySystemState[] and onSelectSystem(systemId: string): void; it never derives medical meaning from value magnitude.
- BodySystemList accepts the same BodySystemState[] and provides keyboard-accessible, screen-reader-readable equivalent navigation.
- ResultsOverview accepts confirmed LabResult[] and shows counts for below, within, above, and needs-review.
- ReferenceRangePlot accepts one confirmed numeric result with numeric low and high bounds; otherwise it renders a text-only status.
- buildTrendSeries(reports: ParsedReport[], canonicalKey: string): TrendSeriesResult returns dated, confirmed points or a specific reason the comparison is unavailable.
- buildChangeSummary(reports: ParsedReport[], canonicalKey: string): ChangeSummaryResult returns exact values, two distinct report dates, unit, and later-minus-earlier numeric difference only when marker and unit match and both reports name the same lab; otherwise it returns a human-readable reason without a difference.

- [ ] Write the failing tests bodySystemsForResults_usesOnlyConfirmedMappedMarkers, bodySystemsForResults_ignoresUnknownMarkers, and bodyMap_selectingSystemFiltersResults; assert that unconfirmed or unknown results never create a highlight.
- [ ] Write the failing tests bodySystemList_matchesMapSelections, bodyMap_usesListFallbackWithoutWebGL, and bodyMap_respectsReducedMotion; assert equal navigation, a usable non-WebGL state, and no automatic motion when reduced motion is preferred.
- [ ] Select a low-poly human atlas whose individual files permit redistribution, record source/license/attribution in docs/ASSET_CREDITS.md, and exclude any CC BY-NC or other non-commercial-only mesh. If provenance is unclear or the optimized asset exceeds a 4 MB compressed GLB budget, use an original stylized Three.js mannequin and custom system markers.
- [ ] Build the scene with user-controlled rotate/zoom, labeled system markers, and no automatic spinning. A selected or flagged system gets one focus highlight and a count of linked confirmed results; status remains textual and comes from the report’s range. Keep the visible caption: “Highlighted regions show systems associated with confirmed tests, not a diagnosis.”
- [ ] Link supported confirmed markers to systems: hemoglobin, white blood cells, and platelets to blood; creatinine and eGFR to kidney function; ALT to liver; glucose and HbA1c to glucose regulation; cholesterol markers to circulation. Keep the explanation tied to each marker guide.
- [ ] Write the failing tests buildTrendSeries_rejectsUnconfirmedResult, buildTrendSeries_rejectsDifferentTest, buildTrendSeries_rejectsDifferentUnit, buildTrendSeries_rejectsMissingDate, and buildTrendSeries_qualifiesDifferentOrUnknownLab; assert that incompatible points are excluded or carry the exact comparison warning.
- [ ] Write the failing tests buildChangeSummary_requiresConfirmedRows, buildChangeSummary_requiresTwoDates, buildChangeSummary_requiresSameUnitAndSameKnownLab, buildChangeSummary_returnsAbsoluteDifference, and buildChangeSummary_reportsWhyItCannotCompare; assert exact arithmetic and no difference when comparability is uncertain.
- [ ] Draw a range plot using the report’s actual printed bounds and exact value; always label the values and the report source.
- [ ] Draw trend lines only for compatible confirmed results; show a visible comparison caution when laboratory identity or methods differ.
- [ ] Add a “What changed” card with both dates, original values and units, the report-specific range status for each, and later-minus-earlier numeric difference when comparable; never use health-direction labels such as better, worse, improving, or declining.
- [ ] Use labels and icons as well as color; support keyboard navigation, text alternatives, a readable data table for each chart, and the 2D body-system list.
- [ ] Do not show a disease-risk label, severity ranking, organ diagnosis, or overall health score.
- [ ] Run visualization tests with synthetic values and confirm charts do not drop out-of-range results or hide units.

### Task 7: Add visit preparation and sample-report flow

**Files:**
- Create: src/features/visit-prep/buildQuestions.ts
- Create: src/features/visit-prep/buildQuestions.test.ts
- Create: src/features/visit-prep/VisitPrep.tsx
- Create: src/features/visit-prep/VisitBrief.tsx
- Create: src/features/visit-prep/print.css
- Create: src/data/sampleReports.ts
- Create: public/demo/lab-report-visit-1.pdf
- Create: public/demo/lab-report-visit-2-scan.pdf

**Interfaces:**
- buildQuestions(results: LabResult[]): VisitQuestion[] returns neutral templates based only on confirmed report flags.
- VisitPrep accepts confirmed reports and renders original values, source-range statuses, source-page references, compatible change details, guide links, and questions.

- [ ] Write the failing tests buildQuestions_usesOnlyConfirmedRows, buildQuestions_returnsNeutralPrompts, and buildQuestions_returnsNoPromptForUnknownFlags; assert prompts cite the report status and contain no diagnosis or treatment instruction.
- [ ] Add two clearly fictional, visibly watermarked sample PDFs for the same invented lab: one selectable-text PDF and one image-based scan with different dates and compatible test names/units. Include synthetic high creatinine and ALT plus in-range results so the demo shows both local text extraction and OCR, the kidney/liver map, and cautious trends after confirmation. Label every sample value and reference interval as fictional demo data; they are not recommended thresholds.
- [ ] Add a “Load sample case” action that opens both bundled PDFs and sends them through the normal local extraction and review flow; do not pre-confirm sample results behind the user’s back.
- [ ] Add neutral prompts such as asking what a result means in context or whether follow-up testing is appropriate.
- [ ] Build a compact visit brief for selected confirmed rows with the original values, each report’s printed range/status, source-page references, optional compatible arithmetic differences, guide sources, and neutral questions.
- [ ] Add print styles so the user can choose the browser’s Save as PDF; do not upload or email the result. Keep all user-entered notes session-only.
- [ ] Run question-builder tests and verify the sample flow can be completed without a personal medical document.
- [ ] Add a Hindi language toggle only if a fluent reviewer can approve all core interface strings and the supported marker glossary; otherwise leave the tested English experience intact.

### Task 8: Accessibility, privacy review, deployment, and submission materials

**Files:**
- Modify: README.md
- Modify: docs/PRODUCT_SPEC.md
- Modify: docs/superpowers/plans/2026-12-11-labsimplify.md
- Modify: index.html
- Create: docs/PRIVACY.md
- Create: docs/DEMO_SCRIPT.md
- Modify: docs/HACKATHON_ALIGNMENT.md
- Modify: docs/DEVPOST_SUBMISSION.md
- Modify: docs/BUILD_LOG.md
- Create: .github/workflows/pages.yml using standard ubuntu-latest GitHub-hosted runners and the official Pages deployment actions
- Modify: public/ocr/README.md

**Interfaces:**
- The published app is static and works without credentials, backend, or paid APIs.
- The README lists the real stack, licenses, content sources, limitations, and AI-assisted coding disclosure.

- [ ] Write the failing end-to-end tests app_completesSampleReportFlow, app_clearsReportOnRequest, and app_neverSendsReportContent; assert the sample completes, clearing removes the visible report, and request mocks receive no selected file or OCR text.
- [ ] Verify upload, review, edit, clear, chart, print, keyboard-only navigation, zoom to 200%, and small-screen layout with synthetic reports.
- [ ] Inspect browser requests to verify no report file, OCR output, health values, or analytics event leaves the browser.
- [ ] Add a prominent scope notice and privacy instructions near the upload control, not only in a footer.
- [ ] Set a Content Security Policy allowing only same-origin scripts, workers, connections, styles, and assets, plus blob/data sources only where needed for local previews and worker execution.
- [ ] Build the static app and deploy it to GitHub Pages, which is available for public repositories on GitHub Free. Keep the deployment workflow on standard GitHub-hosted runners; these are free for public repositories.
- [ ] Update acknowledgments with actual library versions, licenses, data/content sources, and AI tools actually used; do not list planned tools as used until they are used.
- [ ] Capture a screenshot of the results view with the body map and confirmed results side by side, plus a screenshot of the equivalent 2D system list.
- [x] Capture evidence-path screenshots showing a selected 3D system, confirmed result, and matching source row highlighted for the synthetic scanned and selectable-text PDFs.
- [ ] Record a 2–5 minute demo: open the fictional report pair, verify OCR, correct one field, select kidney and liver associations in the 3D map, show the linked result count and printed-range status, open a result’s highlighted source row, show a compatible “What changed” card, inspect range and trend views, print the visit brief, clear data, and explain the map’s limits.
- [ ] Run a five-person comprehension walkthrough using fictional reports only. Ask each person to find what one test measures, its reported value/unit/range, the source page, and one question for a clinician. Record where people hesitate and fix the most common wording/navigation issue; do not collect personal health information or present this as clinical validation.
- [ ] Complete all seven fields in docs/DEVPOST_SUBMISSION.md with verified links and descriptions of the shipped app; remove planning language from the final write-up.
- [ ] Map each judging criterion to evidence from the actual prototype and report only real user-walkthrough findings.
- [ ] Update docs/BUILD_LOG.md with dated implementation milestones and actual verification evidence; preserve the original commit history.
- [ ] Confirm student/country/age/team eligibility and the one-project-per-person rule before submission.
- [ ] Complete all seven event submission items and submit by Dec 19, 2026, 11:30 AM IST, leaving a two-hour buffer before the stated deadline.

## Suggested Build Schedule

This schedule is the initial plan. The first two local checkpoints include the app shell, browser-side import/OCR, row review, source-row outlines, starter guide, body map, comparisons, and visit brief. Remaining items below still need to be built or verified and should be re-dated only when work is actually done.

- Dec 11–12: freeze the user problem and core scope; build the app shell, report model, and synthetic report pair.
- Dec 13–14: broaden parser coverage, refine the reviewed marker and term guide, and capture first-time-reader feedback.
- Dec 15: write and source-check plain-language marker and term guides.
- Dec 16: connect the 3D map to confirmed marker data and add range, trend, and “What changed” views.
- Dec 17: feature freeze; run accessibility, privacy, and comprehension checks and fix blocking issues.
- Dec 18: deploy the working demo, capture screenshots, finish acknowledgments and Devpost fields, then record and review the 2–5 minute video.
- Dec 19 by 11:30 AM IST: submit and confirm the Devpost page well before the 1:30 PM IST deadline.

## Free Resource Notes

- GitHub Pages is available in public repositories on GitHub Free: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Standard GitHub-hosted runners are free for public repositories: https://docs.github.com/en/actions/concepts/billing-and-usage
- Tesseract.js runs in the browser; it recognizes images and does not process PDFs directly, so PDF.js must render scanned PDF pages first: https://github.com/naptha/tesseract.js
- MedlinePlus explains that reference ranges vary, one result is not a complete health picture, and values should be interpreted with clinical context: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
- The FDA’s January 2026 CDS guidance includes functions intended for patients and caregivers; the app must avoid diagnosis/treatment claims and must not treat a disclaimer as a substitute for reviewing intended function: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software
- Three.js is MIT-licensed: https://github.com/mrdoob/three.js/blob/dev/LICENSE
- Z-Anatomy’s atlas is CC BY-SA 4.0, with some referenced components under separate licenses; include only per-file-reviewed assets: https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/License.txt
