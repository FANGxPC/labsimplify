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
6. The user can open a plain-language guide for supported markers, view the charts, add a second dated report for cautious trend display, and print neutral questions for a clinician.
7. The user can clear the current session at any time. Nothing is saved to an account or sent to an application server.

## First-release scope

### In scope

- Common blood tests represented in CBC, metabolic, lipid, and HbA1c panels.
- PDF and image intake processed entirely in the browser.
- Files up to 15 MB and PDFs up to 15 pages; larger, encrypted, or damaged documents show an error and a manual-entry fallback.
- A review-and-correct step before a report is summarized.
- A deterministic parser for common table rows; no diagnosis or causal reasoning.
- A curated, source-linked glossary for a limited set of common markers.
- A count summary of confirmed values marked below, within, above, or needing review against the report's own range.
- A range-position visual for numeric values with a complete numeric interval.
- A trend chart for matching tests with matching units and dates; show a caution or refuse comparison when the report source or comparability is uncertain.
- A print-friendly appointment-preparation sheet with the original confirmed values and neutral question prompts.
- English first. A hand-reviewed Hindi glossary is a stretch goal, not a machine-translated safety-critical feature.
- Synthetic sample documents and test data only.

### Out of scope

- Diagnosis, risk scoring, treatment or medication recommendations, emergency triage, and statements that a result is safe or dangerous.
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
- Display the OCR source line beside each proposed extraction and require user confirmation before charts or summaries use it.

MedlinePlus notes that lab reference ranges can vary by laboratory and test method, that a result outside the range may or may not indicate a problem, and that results should be considered with a clinician and other health information. See [How to Understand Your Lab Results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/).

## Data and privacy

- Process PDF text, page rendering, OCR, parsing, correction, and charts in the browser.
- Bundle the PDF.js worker, Tesseract.js worker, and English OCR data with the static app so report contents do not need to be fetched from third-party CDNs.
- Add a Content Security Policy that restricts scripts, workers, and network connections to the app origin, with only the blob/data sources required for local file previews and OCR workers.
- Keep reports in memory only for the current browser session; do not write report content to localStorage, IndexedDB, cookies, console logs, analytics, or remote endpoints.
- Provide a clear-session control that removes the loaded file, extracted text, confirmed values, and charts.
- Use synthetic examples in screenshots, tests, public issue reports, and the demo video.
- The static site host necessarily receives ordinary page-request metadata; the product must not transmit selected report contents.

## Free-only constraint

The build must have a $0 runtime path: public GitHub repository, static hosting on GitHub Pages, open-source JavaScript libraries, local browser processing, and no paid services, model API, API key, subscription, or required custom domain.

## Success criteria

- A first-time user can upload the included synthetic report and understand the review screen without instructions.
- The interface never presents an unconfirmed OCR value as a verified result.
- Missing or uncertain ranges never receive an inferred status.
- A chart never compares mismatched tests or units without an explicit caution.
- The project works without API credentials or network access after the static app and its local assets have loaded.
- A 2–5 minute demo can show upload, confirmation, explanation, visualization, privacy behavior, and the project’s limits.
