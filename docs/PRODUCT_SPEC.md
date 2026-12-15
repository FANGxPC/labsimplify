# LabSimplify Product Brief

> **Prototype status, Dec 12, 2026:** the current branch implements local PDF/image intake, row review and correction, exact-match source-row outlines, eleven source-linked marker explanations and process diagrams, a 3D system map, optional molecular/protein structures and locally rendered biology concept scenes, unit/flag help, report-specific range views, compatible visit comparison, and a printable source-linked visit brief with neutral prompts. Public deployment is still in progress. Current limits include a narrow deterministic parser and no user-comprehension study. See the current implementation details in [README.md](../README.md).

## Goal

Build a free, privacy-first web prototype that helps a non-specialist understand a common laboratory report in plain language. Preserve each source value and show what a test measures, what the report itself says, where the result came from, and how the person can discuss it with a healthcare professional.

## User and problem

The primary user is an adult patient who receives a PDF, scan, or photo of a laboratory report and cannot confidently read its abbreviations, units, flags, values, and reference ranges. They need a simple explanation that stays connected to the wording and numbers in their own document, visual context for relevant results, and a clear way to prepare questions without uploading the report to a paid service.

## Core experience

Every screen should help answer four everyday questions: **What is this test? What does my report say? Where did this value come from? What could I ask my clinician?**

- Start with a short “In plain language” explanation. Let the user open “More context” for a longer, source-linked note.
- Show a separate “On your report” block with the exact test label, value, unit, printed range, and the lab’s flag or the app’s report-specific range status.
- Explain supported abbreviations, units, and report flags with a reviewed local glossary. If a term is not in the glossary, keep the original wording and say no explanation is available.
- Keep the source page and extracted line one click away. Visualizations add context to those values.
- Offer neutral prompts tied to a confirmed report flag or printed interval, without diagnosis or treatment suggestions, and include them in the visit brief.

## MVP user journey

1. The user opens the one-click fictional sample case or chooses a PDF, JPEG, PNG, or WebP file.
2. The browser extracts selectable PDF text directly. For image-only pages, PDF.js renders each page and Tesseract.js recognizes its text locally.
3. The app proposes rows containing a test name, result, unit, reference interval, report flag, and source location.
4. The user reviews and corrects each row. Uncertain values remain unclassified until confirmed.
5. A simple-language overview explains supported test names and abbreviations, and shows confirmed values only against the reference range printed on the same report.
6. The user opens a 3D body-system explorer that highlights systems linked to confirmed markers in a reviewed mapping catalog. Selecting a region filters the results and opens the related marker guide. A keyboard-friendly list offers the same navigation.
7. The selected marker opens a body → sample → measurement diagram and can open a marker-specific 3D view. Public molecule and protein structures are opt-in and use fixed public IDs; locally authored concept scenes explain tests that are not one molecule.
8. Selecting a result shows the exact quoted source line and page number. The local original-page preview outlines the row only when its normalized text matches exactly one positioned PDF-text or OCR line. If that match is absent or ambiguous, the quote and page remain available without an outline.
9. The user compares compatible dated reports in a “What changed” card, with exact values and units. The app makes no better/worse judgment and suppresses the calculated difference when test identity, unit, date, or report source cannot be matched safely.
10. The user can print a visit-preparation brief with confirmed values, source-page references, comparison notes, neutral questions, and an optional personal note for a clinician visit.
11. The user can clear the current session at any time. Nothing is saved to an account or sent to an application server.

## Demonstration centerpiece

- Start with a one-click sample case containing a pair of fictional reports so the complete walkthrough works without a personal medical document or account setup. Mark the sample values and reference intervals as fictional demo data.
- After the user confirms the extracted rows, show the readable results and body-system explorer together. The eleven-row sample covers kidney, liver, glucose, blood, and circulation guides; creatinine and ALT are outside their respective fictional report intervals, so the kidney and liver regions are easy to find in the 3D view. The invented H flags demonstrate the local flag explanation.
- Selecting a system filters to its confirmed linked test, shows its count and exact report-range status in text, and opens its plain-language guide. Keep the original value, unit, printed range, and source line visible in the result details.
- Selecting one of those result cards opens the exact row in its synthetic report PDF; the selected source line is outlined to demonstrate where the extracted value came from.
- Open the selected marker’s process diagram, then an interactive molecule/protein reference structure or a locally rendered kidney-filter, blood-cell, platelet-plug, or lipoprotein concept scene. The reference structures are never taken from the report.
- The same two fictional report dates demonstrate a range-position view, a trend chart, and a “What changed” card for matching tests. The card shows the arithmetic and units only; it never says that a result is improving or worsening. If values are not comparable, explain why and omit the calculated difference.
- Finish by printing a compact visit brief containing selected confirmed results, each report’s exact source quote and page, printed interval/status, and neutral questions.
- The body view is a navigation aid: a highlight means a confirmed test is associated with that system. It does not mean that an organ is affected or identify the cause of a result.

## First-release scope

### In scope

- Common blood tests represented in CBC, metabolic, lipid, and HbA1c panels.
- PDF and image intake processed entirely in the browser.
- Files up to 15 MB and PDFs up to 15 pages; larger, encrypted, or damaged documents show an error and a manual-entry fallback.
- A review-and-correct step before a report is summarized.
- A deterministic parser for common table rows; no diagnosis or causal reasoning.
- A curated, source-linked glossary for a limited set of common markers.
- A body-to-measurement diagram for each supported marker and an optional 3D view tailored to that marker's biology.
- Opt-in PubChem and AlphaFold requests with fixed public identifiers, plus locally rendered concept models for kidney filtration, blood cells, platelet aggregation, and lipoprotein particles.
- A plain-language term guide for the abbreviations, units, range labels, and report flags in the supported markers and fictional sample reports.
- A two-level explanation card: one short everyday-language explanation by default, with sourced context available on demand.
- A “Where this came from” evidence panel that shows the exact source quote and page number and can open a local original-page preview. The preview outlines a uniquely matched positioned PDF-text or OCR line; no outline is drawn when that match is missing or ambiguous.
- An interactive 3D body-system map driven by a reviewed, explicit test-to-system mapping. It highlights the system associated with a confirmed marker and filters the result list when selected.
- A selected or flagged system gets one clear highlight and a count of its confirmed linked results; individual result statuses remain textual and come from the report's printed ranges.
- An always-visible button list that provides the same body-system navigation as the 3D scene, including when WebGL is unavailable or the user prefers to avoid rotating the model.
- A count summary of confirmed values marked below, within, above, or needing review against the report's own range.
- A range-position visual for numeric values with a complete numeric interval.
- A trend chart for matching tests with matching units and dates; show a caution or refuse comparison when the report source or comparability is uncertain.
- A “What changed” comparison card with exact dates, values, units, and the numeric difference (later value minus earlier value) only for confirmed, matching tests with the same unit and known matching report source. Otherwise explain why no difference is calculated.
- Two fictional, visibly watermarked, eleven-row sample reports with different dates and compatible test names and units for demonstrating all eleven guides across five systems, supported unit and flag help, and a cautious trend; all sample intervals are explicitly labeled fictional.
- A print-friendly visit-preparation brief with selected confirmed values, report-specific status and range, exact source quotes and page references, neutral question prompts based on flags or intervals, and an optional session-only personal note.
- English first. A Hindi interface and glossary are a stretch goal that ships only after fluent human review; no automatic translation of safety-related explanations.
- Synthetic sample documents and test data only.

### Out of scope

- Diagnosis, risk scoring, treatment or medication recommendations, emergency triage, and statements that a result is safe or dangerous.
- Claims that a highlighted organ is diseased, damaged, or the cause of a result. A body highlight only identifies a documented association between a marker and a body system.
- Medical-image interpretation, X-ray or MRI analysis, prescriptions, insurance forms, and discharge summaries.
- User accounts, family profiles, a server, a database, cloud storage, or report retention.
- Sending report text or images to third-party APIs, LLMs, analytics, or advertising services. Opt-in requests for fixed public structure IDs are allowed; those identifiers are authored in the app and are not derived from report content.
- Universal reference ranges or unit conversion in the first release.
- Claims that the prototype is clinically validated, production-ready, or regulatory-cleared.

## Interpretation and visualization rules

- Preserve the original test label, reported value, unit, and printed range.
- Use the report's own range for status. If the range is missing, ambiguous, non-numeric, or poorly read, display “Needs review” rather than guessing.
- Never silently convert units. Do not compare trends across units. If lab identity is absent or changes, explain that methods and ranges may differ and keep the comparison visibly qualified.
- Pair every status with words and an icon; color alone cannot carry meaning.
- Use “below the range on this report,” “within the range on this report,” or “above the range on this report.” Avoid labels like “healthy,” “dangerous,” or “organ severity.”
- Introduce the plain-language meaning before optional technical context. Define a supported abbreviation or unit on first use; do not guess meanings for unfamiliar abbreviations, units, or flags.
- Keep “what the test measures” separate from “what this result means for this person.” The app can explain the former and report the printed range; a clinician interprets the result in the person’s context.
- Do not provide an overall health score. An explanation describes what a marker measures and why a clinician may consider it with other information; it does not infer a condition from a result.
- Map only confirmed supported markers to systems using the authored catalog. Unknown or unconfirmed markers do not highlight a body region.
- Label the 3D view “Systems related to these tests.” Do not use copy such as “problem area,” “damaged organ,” or “severity.”
- A body-region highlight means “a related confirmed test is selected,” not that the region has a condition.
- Use one focus highlight and a count badge, not an intensity scale. The highlight shows a selected or flagged test association; it does not represent disease severity.
- Keep the model illustrative. Do not claim anatomical precision or use the 3D scene to interpret medical images.
- Provide a 2D list with identical information and controls; offer a static view when reduced motion is enabled.
- Display the OCR source line beside each proposed extraction and require user confirmation before charts or summaries use it.
- Keep source coordinates as provenance only. Draw an outline only for a unique normalized exact-text match to a positioned PDF-text or OCR line. When the match cannot be resolved uniquely, show the original quote and page without an outline.
- Do not show a numeric OCR-confidence percentage to users. Use clear review language for uncertain fields and let people compare the extraction with the source.
- A “What changed” card reports arithmetic, not clinical meaning. Do not label a change as better, worse, improving, or declining; retain each report’s own printed-range status.

MedlinePlus notes that lab reference ranges can vary by laboratory and test method, that a result outside the range may or may not indicate a problem, and that results should be considered with a clinician and other health information. See [How to Understand Your Lab Results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/).

## Data and privacy

- Process PDF text, page rendering, OCR, parsing, correction, and charts in the browser.
- Bundle the PDF.js worker, Tesseract.js worker, and English OCR data with the static app so report contents do not need to be fetched from third-party CDNs.
- Add a Content Security Policy that restricts scripts and workers to the app origin and limits network requests to the app origin plus the two optional structure hosts, with blob/data sources required for local previews and OCR workers.
- Keep reports in memory only for the current browser session; do not write report content to localStorage, IndexedDB, cookies, console logs, analytics, or remote endpoints.
- Keep the optional visit note in page memory only, clear it with the report session, and include it in print output only when the user chooses to print.
- Provide a clear-session control that removes the loaded file, extracted text, confirmed values, and charts.
- Use synthetic examples in screenshots, tests, public issue reports, and the demo video.
- Keep authored concept geometry local. For remote public structure records, preserve source links and required attribution in docs/ASSET_CREDITS.md and docs/THIRD_PARTY_NOTICES.md; use only records with clear public access and attribution terms.
- The static site host necessarily receives ordinary page-request metadata; the product must not transmit selected report contents.

## Free-only constraint

The build must have a $0 runtime path: public GitHub repository, static hosting on GitHub Pages, open-source JavaScript libraries, local browser processing, and no paid services, model API, API key, subscription, or required custom domain.

## Success criteria

- A first-time user can upload the included synthetic report and understand the review screen without instructions.
- A first-time reader can find what a supported test measures, the exact value/unit/range shown in their report, and the source line without needing to know medical abbreviations.
- The complete demo can run from the included fictional report pair: confirm rows, focus kidney and liver systems, open their guides, and inspect range and trend views.
- The sample-case button loads both demo reports and follows the same review and confirmation steps as a user upload.
- The interface never presents an unconfirmed OCR value as a verified result.
- Missing or uncertain ranges never receive an inferred status.
- A chart never compares mismatched tests or units without an explicit caution.
- Selecting a confirmed mapped marker highlights only its reviewed system, filters to its linked results, and shows the printed-range status; an unknown or unconfirmed marker has no body highlight.
- Selecting an extracted result shows its exact source quote and page number and can open the original page preview. A source-row outline appears for a unique exact text match in selectable PDF text or local OCR; a missing or ambiguous match has no outline.
- The comparison card calculates the later-minus-earlier numeric difference only when the confirmed marker, unit, two distinct dates, and known matching report source are present; every displayed value retains its date and unit.
- The printable visit brief includes the selected confirmed values, each report's own range status, filename/page/exact quote, neutral questions without diagnosis or treatment instructions, and any optional personal note entered in the current session.
- The 2D system list offers the same selection, result count, statuses, and guide links as the 3D view.
- Core features work without API credentials or network access after the static app and local assets load. Optional public molecule/protein views require internet access; local concept and process diagrams remain available.
- A 2–5 minute demo can show upload, confirmation, 3D system highlighting, explanation, charts, privacy behavior, and the project’s limits.
- The demo follows one confirmed result from a 3D system selection to its result card and source line on the original report.
- A user can print a concise visit brief without losing the original values, units, report-specific ranges, filenames, source quotes, or page references.
- In a short walkthrough using fictional data, at least 4 of 5 first-time readers can identify a selected test’s plain-language description, report value, printed range, and source page within two minutes without verbal coaching.
