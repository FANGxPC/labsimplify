# STEM for Tomorrow 2026 · Devpost Draft

**Status: not ready to submit.** The local prototype and source branch are being built during the event window. A public hosted demo, screenshots, a 2–5 minute video, a final review of every feature claim, and the participant eligibility check are still required.

## 1. Project title

**LabSimplify — Understand your lab report**

## 2. Project description

People often receive lab reports filled with unfamiliar test names, units, and ranges. LabSimplify helps a reader see what a common test measures, what their report says, and where an extracted value came from.

The browser reads selectable PDF text locally or uses bundled OCR for image-only pages. The reader checks each extracted value, unit, and printed interval before exploring it. Confirmed results can be viewed against the report’s own interval, connected to an illustrative body-system map, compared with a compatible dated report, and included in a printable visit brief with exact source lines, page references, neutral questions based on report flags or intervals, and an optional note that stays in page memory.

LabSimplify is free and does not use an account, paid API, hosted AI, or report-upload server. It is for education and appointment preparation. It does not diagnose, recommend treatment, or decide what a result means for an individual.

All bundled sample reports, values, intervals, and flags are fictional. The current guide covers eleven markers: creatinine, eGFR, ALT, glucose, hemoglobin, Hemoglobin A1C, white blood cell count, platelets, total cholesterol, HDL, and LDL. Local term help explains supported report units and H/L flags without changing their source wording. The body figure is an illustrative association guide, not a clinical anatomy model. The source view shows the exact quoted line and original page preview, with an outline only when normalized text matches one positioned PDF-text or OCR line uniquely.

## 3. Technical implementation

The static React/TypeScript/Vite app extracts text and renders PDF pages using PDF.js 6.5.438. Tesseract.js 7.0.0 with a locally bundled English LSTM model reads image-only scans in the browser. A deterministic pattern parser proposes common numeric rows, and the user must confirm or correct every included row before statuses, charts, or summaries use it. Range status uses only the bounds printed on that report; no universal ranges or unit conversion are added.

Eleven authored marker guides and local definitions for supported units and report flags link to MedlinePlus references or the exact report row. A Three.js 0.187.0 schematic scene maps confirmed supported markers to authored body-system associations. Recharts 3.11.3 displays compatible report values. Comparisons require matching tests, units, dates, and a shared known lab name; the card reports arithmetic only and avoids a better/worse judgment. The site is static; there is no report-processing backend or hosted model.

See [README](../README.md), [privacy notes](PRIVACY.md), [asset credits](ASSET_CREDITS.md), and [third-party notices](THIRD_PARTY_NOTICES.md) for the complete stack, limits, and actual acknowledgments.

## 4. Project demonstration

- **Live hosted demo:** not deployed yet.
- **Screenshots:** source-row evidence for the selectable-text and scanned reports is committed in the README. Capture final result, comparison, and visit-brief screens for Devpost after the hosted demo is ready.
- **Demo video:** not recorded. Use the [3-minute walkthrough](DEMO_SCRIPT.md), then add a public 2–5 minute video link.
- Use the bundled fictional text report and raster-only scan in all public media. Never record or publish a real person’s medical report.

## 5. Source code / project files

- **Repository:** [github.com/FANGxPC/labsimplify](https://github.com/FANGxPC/labsimplify)
- **Prototype branch:** [codex/labsimplify-prototype](https://github.com/FANGxPC/labsimplify/tree/codex/labsimplify-prototype)
- The README contains local setup steps. The branch is the implementation checkpoint; `main` has not been merged or deployed.

## 6. Demo video

**Pending.** Record the walkthrough in [DEMO_SCRIPT.md](DEMO_SCRIPT.md), keep it between two and five minutes, and replace this note with the final public video URL.

## 7. Acknowledgments

- **AI-assisted planning and coding:** OpenAI Codex. The shipped app does not call an AI model or transmit report data to an AI service.
- **PDF processing:** PDF.js 6.5.438, Apache-2.0.
- **OCR:** Tesseract.js 7.0.0 and Tesseract.js Core 7.0.0, Apache-2.0; English model data package `@tesseract.js-data/eng` 1.0.0, MIT.
- **UI and visualization:** React 19.3.1 and Recharts 3.11.3, MIT; Three.js 0.187.0, MIT; Lucide React 1.89.0, ISC; Vite 8.4.2, MIT; TypeScript 5.9.3, Apache-2.0.
- **Medical information references:** MedlinePlus pages for creatinine, eGFR, ALT, blood glucose, hemoglobin, WBC, platelet tests, Hemoglobin A1C, total cholesterol, LDL, and HDL. Explanations are original paraphrases with links.
- **Sample data:** two original, visibly fictional report files generated with ReportLab 5.1.0 and Pillow 12.3.0. They contain no real patient information.
- **3D assets and datasets:** no external model assets, patient data, medical-image dataset, or third-party dataset. The body illustration is original Three.js geometry.
- Full licensing details and local license files: [Third-party notices](THIRD_PARTY_NOTICES.md) and [Asset credits](ASSET_CREDITS.md).

## Submitter eligibility check

- [ ] Student eligibility and eligible-country requirements confirmed.
- [ ] Age-of-majority requirement met, or parental permission arranged where required.
- [ ] Team has 1–4 eligible members and this is each person’s only team/project submission for the event.
- [ ] Public repository, demo link, all seven Devpost fields, and video are accessible before final submission.
