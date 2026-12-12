# LabSimplify

**Understand the page. Know what to ask.**

LabSimplify is a free, browser-only prototype that helps people read common lab reports. It turns supported PDF or image rows into editable, user-confirmed results, explains eleven common tests in plain language, shows each value against the interval printed on its report, and connects selected tests to an illustrative 3D body-system map.

> **Hackathon prototype.** This is an educational and appointment-preparation project. It does not diagnose, recommend treatment, or decide what a result means for an individual. It is not clinically validated.

## Try it

Use the fictional case to see a selectable-text PDF and a scanned PDF pass through the same local extraction and review flow. The sample’s names, values, units, dates, intervals, and flags are invented. Its intervals are for interface demonstration only and are not recommended thresholds.

After reviewing the rows, the prototype can:

- Explain creatinine, eGFR, ALT, glucose, Hemoglobin, Hemoglobin A1C, white blood cell count, platelet count, total cholesterol, HDL, and LDL with short source-linked guides.
- Follow a selected marker through a body → sample → measurement diagram, then open an interactive 3D molecule/protein view or a locally built concept scene for kidney filtration, blood cells, platelet plug formation, or a cholesterol-carrying particle.
- Open an inline explanation for supported units such as mg/dL or K/uL and report flags such as H, without changing the report’s original wording or range.
- Show the exact value, unit, printed interval, status, source quote, page number, and original page preview.
- Filter confirmed results by associated body system in a manually rotatable Three.js scene, with an always-visible button list for equivalent navigation.
- Compare dated visits and show later-minus-earlier arithmetic only when test, unit, date, and known lab identity meet the comparison rules.
- Prepare a printable brief with selected values, report-specific ranges, source lines and pages, neutral questions, and an optional personal note.
- Clear the active report session and revoke local page previews.

The 3D figure is an original, simple geometry illustration. A highlight means that a confirmed test is associated with a body system; it does not show disease or locate a problem. The quoted source line is shown beside the original page. The page preview outlines a row only when its normalized text matches exactly one positioned PDF-text or OCR line. If a unique match cannot be verified, the quote remains visible and no outline is drawn.

Optional structure views use fixed public records only: PubChem 3D conformers for creatinine, glucose, and cholesterol, and AlphaFold predictions for GPT1/ALT and hemoglobin beta. These are reference structures, not models from the user's sample. Other 3D scenes are simplified illustrations built by the app. Every view is labeled with its scope and limits.

The screenshots show the same source-row outline working with the synthetic scanned and selectable-text PDFs:

![Fictional scanned report with the matched row outlined beside the 3D body-system map](docs/screenshots/scanned-source-row-highlight.png)

![Fictional selectable-text report with the matched row outlined beside the 3D body-system map](docs/screenshots/selectable-source-row-highlight.png)

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm for the current Vite version. The app has no API key or `.env` setup.

```bash
npm install
npm run dev
```

To create and serve a production build locally:

```bash
npm run build
npm run preview
```

The example reports can be regenerated with Python using the free tools listed in [`requirements-demo.txt`](requirements-demo.txt):

```bash
python3 -m pip install -r requirements-demo.txt
python3 tools/generate_demo_reports.py
```

## What the prototype supports

- PDF, JPEG, PNG, and WebP files up to 15 MB; PDFs up to 15 pages.
- Selectable PDF text with PDF.js. Pages without usable text and image files use locally bundled Tesseract.js OCR.
- Deterministic extraction of rows with numeric values, units, and a two-sided printed interval. OCR and parser output is unconfirmed until the user reviews it.
- Manual row entry for documents or tests that are not recognized.
- English explanations for eleven markers across Kidney, Liver, Glucose, Blood, and Circulation: creatinine, eGFR, ALT, glucose, Hemoglobin, Hemoglobin A1C, white blood cell count, platelet count, total cholesterol, HDL, and LDL.
- Statuses based only on the confirmed report interval: below, within, above, or needs review.

The parser is intentionally narrow. It can miss unusual layouts, flags, non-numeric results, one-sided intervals, or locale-specific date formats. A missing or ambiguous date should be set or corrected in review. If a test is unsupported, use the visible manual-entry path and confirm the source details yourself. A displayed range status describes the report, not a diagnosis.

## Privacy and cost

- The browser reads the selected file locally. Report files, extracted text, values, and ranges stay in the page session and are not sent to a backend, hosted AI model, analytics service, or third-party OCR service.
- PDF.js, the OCR worker, the OCR model, and the Three.js scene are bundled or loaded from this site. No paid API, account, subscription, or custom domain is required.
- The OCR worker is configured not to cache training data. The app does not write reports to localStorage or an account. Clearing the session removes report state and revokes the temporary local preview URLs.
- The fictional sample PDFs are static public files. Fetching those examples does not send a user document; every sample value, interval, and flag is invented.
- Only after the user opens a molecular structure view, the browser may request a fixed PubChem compound ID or AlphaFold protein accession. Those public identifiers are not derived from the report; no report content is sent. The model views need an internet connection, while concept scenes work locally.
- Public data services and MedlinePlus receive ordinary network metadata when a user opens a structure or source link. The app does not attach report content to those requests.

See [Privacy notes](docs/PRIVACY.md) for the data-flow details.

## Stack and acknowledgments

Runtime dependencies and versions in this checkpoint:

- React 19.3.1, TypeScript 5.9.3, and Vite 8.4.2 — React/Vite MIT; TypeScript Apache-2.0.
- PDF.js (`pdfjs-dist` 6.5.438) — Apache-2.0.
- Tesseract.js 7.0.0 and `tesseract.js-core` 7.0.0 — Apache-2.0; English LSTM data package 1.0.0 — MIT.
- Three.js 0.187.0 and Recharts 3.11.3 — MIT; Lucide React 1.89.0 — ISC. Three.js powers the body map and optional 3D structure/concept views.
- ReportLab 5.1.0 and Pillow 12.3.0 are used only by the optional script that generates the fictional report fixtures. They are not browser runtime dependencies.

Medical guide wording is original paraphrase based on public MedlinePlus references for all eleven supported markers, listed in [Asset credits](docs/ASSET_CREDITS.md). The sample documents, marker diagrams, body map, and concept scenes are original project work. Optional PubChem and AlphaFold structures are fetched from their cited public sources only after a user opens that view; no patient report data or medical image is used.

**AI-assisted development disclosure:** OpenAI Codex was used to help plan and implement this project. The app does not call a hosted AI model or send report data to an AI service.

More detail is in [Asset credits](docs/ASSET_CREDITS.md) and [Third-party notices](docs/THIRD_PARTY_NOTICES.md). Source code is MIT-licensed; see [LICENSE](LICENSE).

## STEM for Tomorrow 2026

- **Primary track:** Biology & Healthcare.
- **Secondary track fit:** Open Innovation.
- **Category fit:** Social Impact.
- **STEM demonstrated:** local document rendering and OCR, deterministic pattern parsing, report-specific range comparison, cautious time-series arithmetic, marker-specific biological process diagrams, and interactive 3D anatomical, molecular, protein, and concept visualizations.

The prototype does not claim AR/VR, generative medical AI, a diagnosis model, or measured health outcomes. See [Hackathon alignment](docs/HACKATHON_ALIGNMENT.md), [the Devpost draft](docs/DEVPOST_SUBMISSION.md), and the dated [build log](docs/BUILD_LOG.md). Source-row evidence screenshots are committed; the hosted demo and 2–5 minute video still need to be prepared before submission.
