# LabSimplify

**Make lab results easier to understand.**

LabSimplify is a planned, free, browser-based educational tool for turning a lab report into a confirmed, readable results table, simple visualizations, and questions a person can take to a clinician.

> **Project status: planning.** This public repository currently contains the product brief and implementation plan. The app has not been built yet.

## Planned first release

- Open one PDF or image report in the browser.
- Extract text locally, then ask the user to verify every detected test, value, unit, and reference range before showing an explanation.
- Explain a small set of common lab markers using a locally stored, source-linked glossary.
- Show each confirmed value against the reference range printed on that report.
- Compare results over time only when the test, unit, and date can be matched safely.
- Make a printable visit-preparation sheet with neutral questions for a healthcare professional.

The first version will focus on common blood-test panels. It will not interpret X-rays or MRIs, diagnose conditions, recommend treatment, or generate an overall health score.

## Privacy and cost

The design is client-only: the selected report stays in the browser and is not sent to an AI provider or application server. Report data will not be persisted by default; a clear action will remove it from the active session. The app will not need an account, API key, paid model, paid API, analytics service, or subscription.

The planned stack uses free, open-source packages and a public GitHub repository. GitHub Pages is the planned static demo host; it is available for public repositories on GitHub Free. See the [GitHub Pages limits and availability](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Medical scope

LabSimplify is for education and appointment preparation, not medical advice. A value outside a printed range is not itself a diagnosis, and a value within range does not rule out a health problem. The app will show the laboratory's own ranges and preserve the original value and unit. It will ask users to confirm OCR output and will point them to a clinician for interpretation in context.

These product limits do not establish regulatory status. The [FDA's January 2026 Clinical Decision Support Software guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software) explains that intended function and claims matter, including for software intended for patients and caregivers.

## Repository documents

- [Product brief](docs/PRODUCT_SPEC.md)
- [Implementation plan](docs/superpowers/plans/2026-12-11-labsimplify.md)

## Planned technology

- React, TypeScript, and Vite for a static single-page app.
- Mozilla PDF.js for text extraction and rendering scanned PDF pages.
- Tesseract.js for in-browser OCR of images and rendered PDF pages. Its project documents browser use and notes that it does not process PDFs directly; the plan therefore uses PDF.js to render pages first. See [Tesseract.js](https://github.com/naptha/tesseract.js).
- Recharts for accessible, responsive charts.
- Vitest and Testing Library for focused parsing and interaction checks once implementation begins.

No paid API or hosted AI model is planned. Medical explanations will be written as a small, reviewed reference catalog with links to [MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/), not generated from a patient's health data.

## Acknowledgments

The project direction was informed by the Agastya concept write-up supplied for this project. Planning and this initial documentation were prepared with OpenAI Codex assistance. When the working prototype is built, this section will be updated with the actual libraries, AI tools, datasets, and content sources used.

## License

MIT. See [LICENSE](LICENSE).
