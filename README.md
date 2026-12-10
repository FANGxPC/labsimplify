# LabSimplify

**Understand what your lab report says.**

LabSimplify is a planned, free, browser-based tool that explains common lab reports in plain language and lets people explore values visually. Each result keeps the original wording, unit, printed range, and source location, so people can see what the report says, what a test measures, and what they may want to ask a clinician.

> **Project status: planning.** This public repository currently contains the product brief and implementation plan. The app has not been built yet.

## Planned first release

- Open the one-click fictional sample case or import a PDF/image report in the browser.
- Extract text locally, then ask the user to verify every detected test, value, unit, and reference range before showing an explanation.
- Explain common test abbreviations, units, report flags, and markers with a locally stored, source-linked glossary. Use simple language first and let people open more context when they want it.
- Show each confirmed value against the reference range printed on that report.
- Highlight the body system associated with a confirmed marker in an interactive 3D atlas, then let people follow the selection to the result and its source line.
- Follow a result back to its exact source line on the uploaded report, with the matching page region highlighted when available.
- Compare compatible reports with a plain “what changed” card showing dates, values, units, and arithmetic differences without calling a change better or worse.
- Make a printable visit-preparation brief with confirmed values, their source pages, and neutral questions for a healthcare professional.

The goal is for a first-time reader to understand what a test measures, what their own report states, where the displayed value came from, and what questions they could take to a clinician.

The first version will focus on common blood-test panels. It will not interpret X-rays or MRIs, diagnose conditions, recommend treatment, or generate an overall health score. The body view will have a keyboard-accessible 2D list fallback and will not label an organ as diseased based on a lab result. A Hindi interface and glossary are a stretch goal, contingent on human review of the translations.

## Privacy and cost

The design is client-only: the selected report stays in the browser and is not sent to an AI provider or application server. Report data will not be persisted by default; a clear action will remove it from the active session. The app will not need an account, API key, paid model, paid API, analytics service, or subscription.

The planned stack uses free, open-source packages and a public GitHub repository. GitHub Pages is the planned static demo host; it is available for public repositories on GitHub Free. See the [GitHub Pages limits and availability](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Medical scope

LabSimplify is for education and appointment preparation, not medical advice. A value outside a printed range is not itself a diagnosis, and a value within range does not rule out a health problem. The app will show the laboratory's own ranges and preserve the original value and unit. It will ask users to confirm OCR output and will point them to a clinician for interpretation in context.

These product limits do not establish regulatory status. The [FDA's January 2026 Clinical Decision Support Software guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software) explains that intended function and claims matter, including for software intended for patients and caregivers.

## Repository documents

- [Product brief](docs/PRODUCT_SPEC.md)
- [Implementation plan](docs/superpowers/plans/2026-12-11-labsimplify.md)
- [Hackathon alignment](docs/HACKATHON_ALIGNMENT.md)
- [Devpost submission draft](docs/DEVPOST_SUBMISSION.md)
- [3-minute demo script](docs/DEMO_SCRIPT.md)
- [Build log](docs/BUILD_LOG.md)

## Planned technology

- React, TypeScript, and Vite for a static single-page app.
- Three.js for the interactive 3D body-system view.
- Mozilla PDF.js for text extraction and rendering scanned PDF pages.
- Tesseract.js for in-browser OCR of images and rendered PDF pages. Its project documents browser use and notes that it does not process PDFs directly; the plan therefore uses PDF.js to render pages first. See [Tesseract.js](https://github.com/naptha/tesseract.js).
- Recharts for accessible, responsive charts.
- Vitest and Testing Library for focused parsing and interaction checks once implementation begins.

No paid API or hosted AI model is planned. Medical explanations will be written as a small, reviewed reference catalog with links to [MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/), not generated from a patient's health data.

The 3D model is still to be selected. The plan is to use original geometry or model assets with verified redistribution terms and include per-asset attribution. Z-Anatomy is licensed CC BY-SA 4.0, while some referenced components have separate licenses; each mesh must be checked and non-commercial-only parts excluded. See [Z-Anatomy's asset license](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/License.txt) and [Three.js MIT license](https://github.com/mrdoob/three.js/blob/dev/LICENSE).

## Acknowledgments

The project direction was informed by the Agastya concept write-up supplied for this project. Planning and this initial documentation were prepared with OpenAI Codex assistance. When the working prototype is built, this section will be updated with the actual libraries, AI tools, datasets, and content sources used.

## License

Source code: MIT. See [LICENSE](LICENSE). Third-party model assets will keep their own license and attribution records.
