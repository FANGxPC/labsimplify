# STEM for Tomorrow 2026 · Project alignment

**Event dates:** Nov 30–Dec 19, 2026
**Submission deadline supplied for this project:** Dec 19, 2026, 1:30 PM IST
**Submission target:** Dec 19, 2026, 11:30 AM IST, leaving a two-hour buffer.
**Prototype status:** working implementation on `codex/labsimplify-prototype`; not merged or hosted. Source-row evidence screenshots are committed. The hosted demo, Devpost video, final presentation captures, and submitter eligibility check are pending.

## Project position

**Pitch:** LabSimplify helps people understand what a lab report says by turning locally extracted rows into user-confirmed results, plain-language explanations, source context, and visual tools for a clinician conversation.

- **Primary track:** Biology & Healthcare.
- **Secondary fit:** Open Innovation.
- **Category fit:** Social Impact.
- **STEM in the current build:** PDF text extraction, local OCR and page rendering, deterministic pattern matching, comparison against report-printed intervals, compatible time-series arithmetic, eleven source-linked marker guides and body-to-measurement diagrams, a source-linked unit and report-flag glossary, an interactive body map, public molecule/protein structures, and locally rendered 3D biology concept scenes.
- **Technology & AI Innovation:** the current app uses local OCR and authored rules. It does not have a generative medical model or diagnostic AI.
- **AR/VR:** not claimed. A Three.js 3D scene alone is not an AR/VR experience.

## What judges can see in the current prototype

1. Start the fictional case. A selectable-text PDF and a raster-only scan pass through the same in-browser import flow.
2. Review and correct test names, values, units, dates, and printed ranges. Rows stay unconfirmed until a user confirms them.
3. Explore confirmed values against the report’s own intervals. Open a result’s source quote and original PDF page preview, or expand help for a supported unit and H/L report flag. The preview outlines the matched row only when normalized source text maps uniquely to a positioned line. Unit and flag help explains the report’s labels and does not diagnose or infer a cause.
4. Select kidney, liver, glucose, blood, or circulation links in a rotatable, schematic 3D figure. The eleven-row sample includes eGFR, hemoglobin, WBC, platelets, total cholesterol, HDL, and LDL, so all five system views contain confirmed markers. The system button list provides the same navigation and remains available for keyboard use.
5. Follow a selected result with its marker-specific body/sample/measurement diagram. Open a public molecule or predicted protein structure where relevant, or an authored kidney-filter, blood-cell, platelet-plug, or lipoprotein concept scene for count- and process-based tests.
6. Compare two fictional reports, see matching values plotted by date, and view exact later-minus-earlier arithmetic when the test, units, dates, and known lab match.
7. Prepare and print a visit brief containing selected values, each source filename/page/quote, report-specific ranges, neutral questions tied to report flags or printed intervals, and an optional session-only personal note.

The original page preview outlines a row only when normalized source text matches exactly one positioned PDF-text or OCR line on that page. If the text is missing or ambiguous, the app shows the quote and page number without an outline. The map’s highlight means a test is associated with that system; it does not mean the organ is diseased or identify the cause of a result.

## Judging criteria and honest evidence

| Criterion | Current evidence | Evidence still needed |
| --- | --- | --- |
| Real-world impact | A working prototype addresses the difficulty of reading common report rows. | A first-time-reader walkthrough and real observations; no usability or health-outcome study has been done. |
| Innovation & creativity | The demo connects report text, user confirmation, source quote, unit/flag explanations, marker process diagrams, anatomical and biological 3D views, report ranges, comparison, and a visit brief. | Confirm that the complete flow works with a range of document layouts and devices. |
| Technical implementation & STEM relevance | PDF.js rendering/text, Tesseract.js OCR, deterministic parsing, report-specific range logic, compatible arithmetic, PubChem SDF parsing, AlphaFold confidence-colored chain rendering, and procedural Three.js scenes. | More parser coverage and broad document testing; the current parser is intentionally narrow. |
| Functionality & execution | Fictional digital and scanned reports, correction/confirmation, 3D navigation and models, comparison, and print view. | Record a clean 2–5 minute walkthrough and capture screenshots from the final build. |
| Presentation & documentation | Public source branch, README, privacy, asset, license, hackathon, and Devpost drafts; source-row screenshots for selectable and scanned PDFs. | Public hosted demo, final presentation captures, final Devpost links, and video. |

Do not present a future walkthrough, planned feature, or synthetic sample value as measured impact or medical guidance.

## Free-only implementation

- Public source repository and static-app architecture.
- Browser-side PDF.js, Tesseract.js, WebAssembly OCR, React, Three.js, Recharts, and Lucide packages; optional no-key PubChem and AlphaFold lookups.
- No paid APIs, hosted AI, custom domains, user accounts, database, or subscriptions.
- Optional local report-fixture generation uses free ReportLab and Pillow packages.

## Required Devpost fields

All seven fields must be filled with final, verifiable content before submission:

1. **Project title:** LabSimplify — Understand your lab report.
2. **Project description:** problem, solution, intended impact, and limits.
3. **Technical implementation:** the actual local-processing architecture and exact dependencies.
4. **Demonstration:** live hosted link and working screenshots.
5. **Source code/files:** public GitHub repository.
6. **Demo video:** a 2–5 minute walkthrough.
7. **Acknowledgments:** actual software, licenses, source material, data, assets, and AI-assisted coding tools.

## Submission readiness checklist

- [ ] Deploy the final static app and verify the public URL.
- [ ] Capture real screenshots of review, result/source, comparison, and visit-brief views.
- [ ] Record and review a 2–5 minute demo using only synthetic reports.
- [ ] Verify all seven Devpost fields and link the public code branch.
- [ ] Confirm student/country/age eligibility, team size 1–4, and one project per person.
- [ ] Submit by Dec 19, 2026, 11:30 AM IST target.
