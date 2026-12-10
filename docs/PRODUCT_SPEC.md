# LabSimplify Product Brief

## Goal

Build a free, privacy-first web prototype that helps a non-specialist understand the labels and numbers on a common laboratory report, while preserving the source values and making it easy to discuss the report with a healthcare professional.

## User and problem

The primary user is an adult patient who receives a PDF, scan, or photo of a laboratory report and cannot confidently read the abbreviations, units, flags, and reference ranges. The user wants a clear explanation and visual context without having their report uploaded to a paid AI service.

## MVP user journey

1. The user opens a synthetic sample report or chooses a PDF, JPEG, or PNG file.
2. The browser extracts selectable PDF text directly. For image-only pages, PDF.js renders each page and Tesseract.js recognizes its text locally.
3. The app proposes rows containing a test name, result, unit, reference interval, report flag, and source text.
4. The user reviews and corrects each row. Uncertain values remain unclassified until confirmed.
5. The app compares confirmed numeric results only with the reference range printed on the same report.
6. The user opens a 3D body-system explorer that highlights systems linked to confirmed markers in a reviewed mapping catalog. Selecting a region filters the results and opens the related marker guide. A keyboard-friendly list offers the same navigation.
7. The user can view the charts, add a second dated report for cautious trend display, and print neutral questions for a clinician.
8. The user can clear the current session at any time. Nothing is saved to an account or sent to an application server.

## Demonstration centerpiece

- Start with a provided pair of fictional reports so the complete walkthrough works without a personal medical document or account setup. Mark the sample values and reference intervals as fictional demo data.
- After the user confirms the extracted rows, show the readable results and body-system explorer together. The sample includes creatinine and ALT rows outside their respective sample-report ranges, so the kidney and liver regions are easy to find in the 3D view.
- Selecting a system filters to its confirmed linked test, shows its count and exact report-range status in text, and opens its plain-language guide. Keep the original value, unit, printed range, and source line visible in the result details.
- The same two fictional report dates demonstrate a range-position view and a trend chart for matching tests. If values are not comparable, explain why and omit the trend rather than estimating.
- The body view is a navigation aid: a highlight means a confirmed test is associated with that system. It does not mean that an organ is affected or identify the cause of a result.

## First-release scope

### In scope

- Common blood tests represented in CBC, metabolic, lipid, and HbA1c panels.
- PDF and image intake processed entirely in the browser.
- Files up to 15 MB and PDFs up to 15 pages; larger, encrypted, or damaged documents show an error and a manual-entry fallback.
- A review-and-correct step before a report is summarized.
- A deterministic parser for common table rows; no diagnosis or causal reasoning.
- A curated, source-linked glossary for a limited set of common markers.
- An interactive 3D body-system map driven by a reviewed, explicit test-to-system mapping. It highlights the system associated with a confirmed marker and filters the result list when selected.
- A selected or flagged system gets one clear highlight and a count of its confirmed linked results; individual result statuses remain textual and come from the report's printed ranges.
- A keyboard-accessible 2D list that provides the same body-system navigation when WebGL is unavailable, the screen is small, or reduced motion is preferred.
- A count summary of confirmed values marked below, within, above, or needing review against the report's own range.
- A range-position visual for numeric values with a complete numeric interval.
- A trend chart for matching tests with matching units and dates; show a caution or refuse comparison when the report source or comparability is uncertain.
- Two fictional, visibly watermarked sample reports with matching dates and values suitable for demonstrating a cautious trend; all sample intervals are explicitly labeled fictional.
- A print-friendly appointment-preparation sheet with the original confirmed values and neutral question prompts.
- English first. A hand-reviewed Hindi glossary is a stretch goal, not a machine-translated safety-critical feature.
- Synthetic sample documents and test data only.

### Out of scope

- Diagnosis, risk scoring, treatment or medication recommendations, emergency triage, and statements that a result is safe or dangerous.
- Claims that a highlighted organ is diseased, damaged, or the cause of a result. A body highlight only identifies a documented association between a marker and a body system.
- Medical-image interpretation, X-ray or MRI analysis, prescriptions, insurance forms, and discharge summaries.
- User accounts, family profiles, a server, a database, cloud storage, or report retention.
- Sending report text or images to third-party APIs, LLMs, analytics, or advertising services.
- Universal reference ranges or unit conversion in the first release.
- Claims that the prototype is clinically validated, production-ready, or regulatory-cleared.

## Interpretation and visualization rules

- Preserve the original test label, reported value, unit, and printed range.
- Use the report's own range for status. If the range is missing, ambiguous, non-numeric, or poorly read, display “Needs review” rather than guessing.
- Never silently convert units. Do not compare trends across units. If lab identity is absent or changes, explain that methods and ranges may differ and keep the comparison visibly qualified.
- Pair every status with words and an icon; color alone cannot carry meaning.
- Use “below the range on this report,” “within the range on this report,” or “above the range on this report.” Avoid labels like “healthy,” “dangerous,” or “organ severity.”
- Do not provide an overall health score. An explanation describes what a marker measures and why a clinician may consider it with other information; it does not infer a condition from a result.
- Map only confirmed supported markers to systems using the authored catalog. Unknown or unconfirmed markers do not highlight a body region.
- Label the 3D view “Systems related to these tests.” Do not use copy such as “problem area,” “damaged organ,” or “severity.”
- A body-region highlight means “a related confirmed test is selected,” not that the region has a condition.
- Use one focus highlight and a count badge, not an intensity scale. The highlight shows a selected or flagged test association; it does not represent disease severity.
- Keep the model illustrative. Do not claim anatomical precision or use the 3D scene to interpret medical images.
- Provide a 2D list with identical information and controls; offer a static view when reduced motion is enabled.
- Display the OCR source line beside each proposed extraction and require user confirmation before charts or summaries use it.

MedlinePlus notes that lab reference ranges can vary by laboratory and test method, that a result outside the range may or may not indicate a problem, and that results should be considered with a clinician and other health information. See [How to Understand Your Lab Results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/).

## Data and privacy

- Process PDF text, page rendering, OCR, parsing, correction, and charts in the browser.
- Bundle the PDF.js worker, Tesseract.js worker, and English OCR data with the static app so report contents do not need to be fetched from third-party CDNs.
- Add a Content Security Policy that restricts scripts, workers, and network connections to the app origin, with only the blob/data sources required for local file previews and OCR workers.
- Keep reports in memory only for the current browser session; do not write report content to localStorage, IndexedDB, cookies, console logs, analytics, or remote endpoints.
- Provide a clear-session control that removes the loaded file, extracted text, confirmed values, and charts.
- Use synthetic examples in screenshots, tests, public issue reports, and the demo video.
- Store redistributable 3D assets locally and include each asset's source, license, and required attribution in docs/ASSET_CREDITS.md. Exclude non-commercial-only assets.
- The static site host necessarily receives ordinary page-request metadata; the product must not transmit selected report contents.

## Free-only constraint

The build must have a $0 runtime path: public GitHub repository, static hosting on GitHub Pages, open-source JavaScript libraries, local browser processing, and no paid services, model API, API key, subscription, or required custom domain.

## Success criteria

- A first-time user can upload the included synthetic report and understand the review screen without instructions.
- The complete demo can run from the included fictional report pair: confirm rows, focus kidney and liver systems, open their guides, and inspect range and trend views.
- The interface never presents an unconfirmed OCR value as a verified result.
- Missing or uncertain ranges never receive an inferred status.
- A chart never compares mismatched tests or units without an explicit caution.
- Selecting a confirmed mapped marker highlights only its reviewed system, filters to its linked results, and shows the printed-range status; an unknown or unconfirmed marker has no body highlight.
- The 2D system list offers the same selection, result count, statuses, and guide links as the 3D view.
- The project works without API credentials or network access after the static app and its local assets have loaded.
- A 2–5 minute demo can show upload, confirmation, 3D system highlighting, explanation, charts, privacy behavior, and the project’s limits.
